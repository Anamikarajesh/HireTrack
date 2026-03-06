from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_db
from models.user import User
from models.profile import Profile
from schemas.profile import ProfileCreate, ProfileResponse
from services.auth_service import get_current_user

router = APIRouter(prefix="/profile", tags=["Profile"])


@router.get("", response_model=ProfileResponse)
async def get_profile(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Profile).where(Profile.user_id == current_user.id))
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found. Create one first.")
    return profile


@router.post("", response_model=ProfileResponse)
async def create_or_update_profile(
    data: ProfileCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Profile).where(Profile.user_id == current_user.id))
    profile = result.scalar_one_or_none()

    if profile:
        # Update existing profile
        for field, value in data.model_dump().items():
            setattr(profile, field, value)
    else:
        # Create new profile
        profile = Profile(user_id=current_user.id, **data.model_dump())
        db.add(profile)

    await db.flush()
    await db.refresh(profile)
    return profile
