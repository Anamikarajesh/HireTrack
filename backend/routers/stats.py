from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_db
from models.user import User
from models.job import Job
from models.interview import Interview
from services.auth_service import get_current_user

router = APIRouter(prefix="/stats", tags=["Analytics"])


@router.get("")
async def get_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get analytics data: status breakdown, source breakdown, response rate, etc."""
    user_id = current_user.id

    # Total jobs
    total_result = await db.execute(
        select(func.count(Job.id)).where(Job.user_id == user_id)
    )
    total_jobs = total_result.scalar() or 0

    # Status breakdown
    status_result = await db.execute(
        select(Job.status, func.count(Job.id))
        .where(Job.user_id == user_id)
        .group_by(Job.status)
    )
    status_breakdown = {row[0]: row[1] for row in status_result.all()}

    # Source breakdown
    source_result = await db.execute(
        select(Job.source, func.count(Job.id))
        .where(Job.user_id == user_id)
        .group_by(Job.source)
    )
    source_breakdown = {row[0]: row[1] for row in source_result.all()}

    # Response rate (interview + offer) / (applied + interview + offer + rejected)
    applied_count = status_breakdown.get("applied", 0)
    interview_count = status_breakdown.get("interview", 0)
    offer_count = status_breakdown.get("offer", 0)
    rejected_count = status_breakdown.get("rejected", 0)

    total_applied = applied_count + interview_count + offer_count + rejected_count
    responded = interview_count + offer_count + rejected_count
    response_rate = round((responded / total_applied * 100), 1) if total_applied > 0 else 0

    # Total interviews
    interview_result = await db.execute(
        select(func.count(Interview.id))
        .join(Job, Interview.job_id == Job.id)
        .where(Job.user_id == user_id)
    )
    total_interviews = interview_result.scalar() or 0

    # Upcoming deadlines (jobs with deadlines in the future)
    from datetime import date
    deadline_result = await db.execute(
        select(Job)
        .where(Job.user_id == user_id, Job.deadline >= date.today())
        .order_by(Job.deadline)
        .limit(10)
    )
    upcoming_deadlines = [
        {
            "id": job.id,
            "company": job.company,
            "role": job.role,
            "deadline": job.deadline.isoformat() if job.deadline else None,
            "status": job.status,
        }
        for job in deadline_result.scalars().all()
    ]

    return {
        "total_jobs": total_jobs,
        "status_breakdown": status_breakdown,
        "source_breakdown": source_breakdown,
        "response_rate": response_rate,
        "total_interviews": total_interviews,
        "upcoming_deadlines": upcoming_deadlines,
    }
