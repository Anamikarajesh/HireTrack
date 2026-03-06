from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ProfileCreate(BaseModel):
    skills: List[str] = []
    preferred_roles: List[str] = []
    experience_level: str = "entry"
    locations: List[str] = []
    min_salary: Optional[float] = None
    resume_summary: Optional[str] = None


class ProfileResponse(ProfileCreate):
    id: int
    user_id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
