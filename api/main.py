import os
import sqlite3
import asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, DB_PATH, SessionLocal
from datetime import datetime
from routers import traffic, vault, threats, auth, anomaly
from websockets_manager import poll_database_for_updates
import models, auth_utils
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
import time

def init_db():
    if not os.path.exists(DB_PATH):
        os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
        # ... schema initialization logic ...

    models.Base.metadata.create_all(bind=engine)
    
    # SEEDING & MIGRATION: Ensure admin exists and is using the stable hashing scheme
    db = SessionLocal()
    admin_pass = os.getenv("ADMIN_PASSWORD", "admin123")
    admin_user = db.query(models.User).filter(models.User.username == "admin").first()

    if not admin_user:
        admin_user = models.User(
            username="admin",
            hashed_password=auth_utils.get_password_hash(admin_pass),
            role="admin"
        )
        db.add(admin_user)
        db.commit()
        print(f"[AUTH SEED] Initial admin user created.")
    else:
        # Check if hash needs upgrade from legacy bcrypt or others
        try:
            scheme = auth_utils.pwd_context.identify(admin_user.hashed_password)
            if scheme != "pbkdf2_sha256":
                print(f"[AUTH MIGRATE] Upgrading legacy hash ({scheme}) for admin...")
                admin_user.hashed_password = auth_utils.get_password_hash(admin_pass)
                db.commit()
                print(f"[AUTH MIGRATE] Admin password hash upgraded to stable scheme.")
        except Exception as e:
            print(f"[AUTH MIGRATE ERROR] Could not verify hash integrity: {e}")
            # Force reset if corrupted or unknown
            admin_user.hashed_password = auth_utils.get_password_hash(admin_pass)
            db.commit()

    db.close()

init_db()

app = FastAPI(title="NetShield API", version="1.0.0")

class RateLimiterMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
        self.requests = {}

    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host
        now = time.time()
        
        # Simple sliding window: 100 requests / 1 minute
        if client_ip not in self.requests:
            self.requests[client_ip] = []
            
        self.requests[client_ip] = [t for t in self.requests[client_ip] if now - t < 60]
        
        if len(self.requests[client_ip]) > 100:
            return Response("Too Many Requests", status_code=429)
            
        self.requests[client_ip].append(now)
        response = await call_next(request)
        return response

app.add_middleware(RateLimiterMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(traffic.router)
app.include_router(vault.router)
app.include_router(threats.router)

async def cleanup_expired_vault_items():
    """Background task to purge expired or retrieved one-time files."""
    while True:
        try:
            db = SessionLocal()
            now = datetime.utcnow()
            
            # Find items that are expired OR were one-time items that have been retrieved
            expired_items = db.query(models.VaultFile).filter(
                (models.VaultFile.token_expiry < now) | 
                (models.VaultFile.is_retrieved == True)
            ).all()
            
            for item in expired_items:
                # Physically delete the encrypted file
                if os.path.exists(item.encrypted_path):
                    os.remove(item.encrypted_path)
                    print(f"[VAULT CLEANUP] Purged encrypted file: {item.encrypted_path}")
                
                # Remove from database
                db.delete(item)
                
            db.commit()
            db.close()
        except Exception as e:
            print(f"[VAULT CLEANUP ERROR] {e}")
            
        await asyncio.sleep(600) # Run every 10 minutes

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(poll_database_for_updates())
    asyncio.create_task(cleanup_expired_vault_items())

@app.get("/")
def read_root():
    return {"status": "ok", "service": "NetShield FastAPI Bridge"}
