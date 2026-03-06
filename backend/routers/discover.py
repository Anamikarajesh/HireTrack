from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from database import get_db
from models.user import User
from models.profile import Profile
from models.job import Job
from models.discovered_job import DiscoveredJob
from schemas.discovered_job import DiscoveredJobResponse, SaveDiscoveredJob, DismissDiscoveredJob
from services.auth_service import get_current_user
from services.claude_service import search_jobs_with_claude

router = APIRouter(prefix="/discover", tags=["AI Job Discovery"])


@router.post("", response_model=List[DiscoveredJobResponse])
async def discover_jobs(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Trigger Claude-powered job search based on user profile."""
    # Get user profile
    result = await db.execute(select(Profile).where(Profile.user_id == current_user.id))
    profile = result.scalar_one_or_none()

    if not profile:
        raise HTTPException(
            status_code=400,
            detail="Create your profile first so we can find matching jobs."
        )

    # Build profile data for Claude
    profile_data = {
        "skills": profile.skills or [],
        "preferred_roles": profile.preferred_roles or [],
        "experience_level": profile.experience_level or "entry",
        "locations": profile.locations or [],
        "min_salary": profile.min_salary,
        "resume_summary": profile.resume_summary,
    }

    # Call Claude (or mock)
    job_results = await search_jobs_with_claude(profile_data)

    # Store results in discovered_jobs table
    discovered = []
    for job_data in job_results:
        dj = DiscoveredJob(
            user_id=current_user.id,
            company=job_data.get("company", "Unknown"),
            role=job_data.get("role", "Unknown"),
            url=job_data.get("url"),
            location=job_data.get("location"),
            match_reason=job_data.get("why_match"),
            match_score=job_data.get("match_score"),
        )
        db.add(dj)
        discovered.append(dj)

    await db.flush()
    for dj in discovered:
        await db.refresh(dj)

    return discovered


@router.post("/save", response_model=dict)
async def save_discovered_job(
    data: SaveDiscoveredJob,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Move a discovered job into the job tracker."""
    result = await db.execute(
        select(DiscoveredJob).where(
            DiscoveredJob.id == data.discovered_job_id,
            DiscoveredJob.user_id == current_user.id,
        )
    )
    dj = result.scalar_one_or_none()
    if not dj:
        raise HTTPException(status_code=404, detail="Discovered job not found")

    # Create a new job entry from the discovered job
    job = Job(
        user_id=current_user.id,
        company=dj.company,
        role=dj.role,
        jd_url=dj.url,
        location=dj.location,
        source="claude_discovery",
        status="saved",
        notes=dj.match_reason,
    )
    db.add(job)

    # Mark discovered job as dismissed (processed)
    dj.dismissed = True

    await db.flush()
    await db.refresh(job)
    return {"message": "Job saved to tracker", "job_id": job.id}


@router.post("/dismiss", response_model=dict)
async def dismiss_discovered_job(
    data: DismissDiscoveredJob,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Dismiss a discovered job suggestion."""
    result = await db.execute(
        select(DiscoveredJob).where(
            DiscoveredJob.id == data.discovered_job_id,
            DiscoveredJob.user_id == current_user.id,
        )
    )
    dj = result.scalar_one_or_none()
    if not dj:
        raise HTTPException(status_code=404, detail="Discovered job not found")

    dj.dismissed = True
    return {"message": "Job dismissed"}
