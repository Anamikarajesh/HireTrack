from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date


class JobCreate(BaseModel):
    company: str
    role: str
    jd_url: Optional[str] = None
    source: str = "manual"
    salary_range: Optional[str] = None
    location: Optional[str] = None
    status: str = "saved"
    deadline: Optional[date] = None
    resume_version_sent: Optional[str] = None
    notes: Optional[str] = None


class JobUpdate(BaseModel):
    company: Optional[str] = None
    role: Optional[str] = None
    jd_url: Optional[str] = None
    source: Optional[str] = None
    salary_range: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None
    deadline: Optional[date] = None
    resume_version_sent: Optional[str] = None
    notes: Optional[str] = None


class JobStatusUpdate(BaseModel):
    status: str  # saved, applied, interview, offer, rejected


class JobResponse(BaseModel):
    id: int
    user_id: int
    company: str
    role: str
    jd_url: Optional[str] = None
    source: str
    salary_range: Optional[str] = None
    location: Optional[str] = None
    status: str
    deadline: Optional[date] = None
    date_added: Optional[datetime] = None
    resume_version_sent: Optional[str] = None
    notes: Optional[str] = None

    class Config:
        from_attributes = True
