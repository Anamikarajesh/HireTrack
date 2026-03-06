from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Date, func
from database import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    company = Column(String, nullable=False)
    role = Column(String, nullable=False)
    jd_url = Column(String, nullable=True)
    source = Column(String, default="manual")  # manual, linkedin, claude_discovery, referral
    salary_range = Column(String, nullable=True)
    location = Column(String, nullable=True)
    status = Column(String, default="saved")  # saved, applied, interview, offer, rejected
    deadline = Column(Date, nullable=True)
    date_added = Column(DateTime(timezone=True), server_default=func.now())
    resume_version_sent = Column(String, nullable=True)
    notes = Column(String, nullable=True)
