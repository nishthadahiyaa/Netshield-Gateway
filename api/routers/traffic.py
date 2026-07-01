from fastapi import APIRouter, Depends, Query, WebSocket, WebSocketDisconnect
from sqlalchemy import func
from sqlalchemy.orm import Session
from typing import List
import models, schemas, auth_utils
from database import get_db
from websockets_manager import manager
import datetime

router = APIRouter(
    prefix="/api/traffic",
    tags=["traffic"]
)

@router.get("/logs", response_model=List[schemas.TrafficLogResponse])
def get_traffic_logs(
    skip: int = 0, 
    limit: int = Query(default=100, le=1000), 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth_utils.get_current_user)):
    
    logs = db.query(models.TrafficLog).order_by(models.TrafficLog.timestamp.desc()).offset(skip).limit(limit).all()
    return logs

@router.get("/chart")
def get_traffic_chart(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    try:
        twenty_four_hours_ago = datetime.datetime.utcnow() - datetime.timedelta(hours=24)
        logs = db.query(models.TrafficLog).filter(models.TrafficLog.timestamp >= twenty_four_hours_ago).all()
        
        buckets = {}
        for i in range(24):
            h = (datetime.datetime.utcnow() - datetime.timedelta(hours=23 - i)).strftime("%H:00")
            buckets[h] = {"time": h, "allowed": 0, "blocked": 0}
            
        for log in logs:
            key = log.timestamp.strftime("%H:00")
            if key in buckets:
                if log.blocked:
                    buckets[key]["blocked"] += 1
                else:
                    buckets[key]["allowed"] += 1
                    
        return list(buckets.values())
    except Exception as e:
        return []

@router.get("/stats")
def get_traffic_stats(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    try:
        # 1. Basic Counts
        total_requests = db.query(models.TrafficLog).count()
        blocked_requests = db.query(models.TrafficLog).filter(models.TrafficLog.blocked == True).count()
        
        # 2. Bandwidth Intensity (Bytes In / Bytes Out)
        bandwidth = db.query(
            func.sum(models.TrafficLog.request_size).label("total_in"),
            func.sum(models.TrafficLog.response_size).label("total_out")
        ).first()

        # 3. Top 10 Domains by Request Count (Last 24 Hours)
        twenty_four_hours_ago = datetime.datetime.utcnow() - datetime.timedelta(hours=24)
        top_domains_raw = db.query(
            models.TrafficLog.domain, 
            func.count(models.TrafficLog.id).label("count")
        ).filter(models.TrafficLog.timestamp >= twenty_four_hours_ago)\
         .group_by(models.TrafficLog.domain)\
         .order_by(func.count(models.TrafficLog.id).desc())\
         .limit(10).all()
        
        top_domains = [{"domain": d, "count": c} for d, c in top_domains_raw]

        # 4. Threat Distribution
        threat_dist_raw = db.query(
            models.TrafficLog.threat_category,
            func.count(models.TrafficLog.id).label("count")
        ).filter(models.TrafficLog.blocked == True)\
         .group_by(models.TrafficLog.threat_category).all()
        
        threat_dist = {str(cat): count for cat, count in threat_dist_raw}

        # 5. System Load (Active Workers via Stats table)
        stats = {}
        for stat in db.query(models.SystemStat).all():
            stats[stat.stat_key] = stat.stat_value
            
        return {
            "total_requests": total_requests,
            "blocked_requests": blocked_requests,
            "allowed_requests": total_requests - blocked_requests,
            "bandwidth": {
                "total_in": bandwidth.total_in or 0,
                "total_out": bandwidth.total_out or 0
            },
            "top_domains": top_domains,
            "threat_distribution": threat_dist,
            "system_stats": stats
        }
    except Exception as e:
        print(f"Stats Error: {e}")
        return {"error": str(e)}

@router.websocket("/live")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Just keep the connection alive
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
