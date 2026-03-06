from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON, func
from database import Base


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    skills = Column(JSON, default=list)  # ["Python", "React", ...]
    preferred_roles = Column(JSON, default=list)  # ["SWE Intern", "Frontend Dev", ...]
    experience_level = Column(String, default="entry")  # entry, mid, senior
    locations = Column(JSON, default=list)  # ["Remote", "NYC", ...]
    min_salary = Column(Float, nullable=True)
    resume_summary = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
