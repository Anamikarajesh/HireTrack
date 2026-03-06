from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class DiscoveredJobResponse(BaseModel):
    id: int
    user_id: int
    company: str
    role: str
    url: Optional[str] = None
    location: Optional[str] = None
    match_reason: Optional[str] = None
    match_score: Optional[float] = None
    searched_at: Optional[datetime] = None
    dismissed: bool = False

    class Config:
        from_attributes = True


class SaveDiscoveredJob(BaseModel):
    discovered_job_id: int


class DismissDiscoveredJob(BaseModel):
    discovered_job_id: int
