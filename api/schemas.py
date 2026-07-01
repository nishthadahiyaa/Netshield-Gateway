from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TrafficLogBase(BaseModel):
    domain: str
    method: Optional[str] = None
    path: Optional[str] = None
    status_code: Optional[int] = None
    request_size: Optional[int] = None
    response_size: Optional[int] = None
    blocked: bool = False
    threat_category: Optional[str] = None
    client_ip: Optional[str] = None

class TopDomainResponse(BaseModel):
    domain: str
    count: int

class BandwidthStats(BaseModel):
    total_in: int
    total_out: int

class TrafficLogCreate(TrafficLogBase):
    pass

class TrafficLogResponse(TrafficLogBase):
    id: int
    timestamp: datetime

    class Config:
        from_attributes = True

class SystemStatBase(BaseModel):
    stat_key: str
    stat_value: str

class SystemStatResponse(SystemStatBase):
    id: int
    updated_at: datetime
    
    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserResponse(BaseModel):
    username: str
    role: str
    
    class Config:
        from_attributes = True
