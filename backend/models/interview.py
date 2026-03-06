from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Date
from database import Base


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False, index=True)
    round_name = Column(String, nullable=False)  # "Phone Screen", "Technical Round 1", etc.
    date = Column(Date, nullable=True)
    interviewer = Column(String, nullable=True)
    outcome = Column(String, nullable=True)  # pending, passed, failed
    prep_notes = Column(String, nullable=True)
