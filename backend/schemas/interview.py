from pydantic import BaseModel
from typing import Optional
from datetime import date


class InterviewCreate(BaseModel):
    round_name: str
    date: Optional[date] = None
    interviewer: Optional[str] = None
    outcome: Optional[str] = None  # pending, passed, failed
    prep_notes: Optional[str] = None


class InterviewUpdate(BaseModel):
    round_name: Optional[str] = None
    date: Optional[date] = None
    interviewer: Optional[str] = None
    outcome: Optional[str] = None
    prep_notes: Optional[str] = None


class InterviewResponse(BaseModel):
    id: int
    job_id: int
    round_name: str
    date: Optional[date] = None
    interviewer: Optional[str] = None
    outcome: Optional[str] = None
    prep_notes: Optional[str] = None

    class Config:
        from_attributes = True
