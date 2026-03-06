from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from database import get_db
from models.user import User
from models.job import Job
from models.interview import Interview
from schemas.interview import InterviewCreate, InterviewUpdate, InterviewResponse
from services.auth_service import get_current_user

router = APIRouter(tags=["Interviews"])


async def _verify_job_ownership(job_id: int, user_id: int, db: AsyncSession) -> Job:
    """Verify that the job belongs to the current user."""
    result = await db.execute(select(Job).where(Job.id == job_id, Job.user_id == user_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.get("/jobs/{job_id}/interviews", response_model=List[InterviewResponse])
async def get_interviews(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await _verify_job_ownership(job_id, current_user.id, db)

    result = await db.execute(
        select(Interview).where(Interview.job_id == job_id).order_by(Interview.date)
    )
    return result.scalars().all()


@router.post("/jobs/{job_id}/interviews", response_model=InterviewResponse, status_code=201)
async def create_interview(
    job_id: int,
    data: InterviewCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await _verify_job_ownership(job_id, current_user.id, db)

    interview = Interview(job_id=job_id, **data.model_dump())
    db.add(interview)
    await db.flush()
    await db.refresh(interview)
    return interview


@router.put("/interviews/{interview_id}", response_model=InterviewResponse)
async def update_interview(
    interview_id: int,
    data: InterviewUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Interview).where(Interview.id == interview_id))
    interview = result.scalar_one_or_none()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    # Verify ownership through the job
    await _verify_job_ownership(interview.job_id, current_user.id, db)

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(interview, field, value)

    await db.flush()
    await db.refresh(interview)
    return interview
