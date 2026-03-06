from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, func
from database import Base


class DiscoveredJob(Base):
    __tablename__ = "discovered_jobs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    company = Column(String, nullable=False)
    role = Column(String, nullable=False)
    url = Column(String, nullable=True)
    location = Column(String, nullable=True)
    match_reason = Column(String, nullable=True)
    match_score = Column(Float, nullable=True)
    searched_at = Column(DateTime(timezone=True), server_default=func.now())
    dismissed = Column(Boolean, default=False)
