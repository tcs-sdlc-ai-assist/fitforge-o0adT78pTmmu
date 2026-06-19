"""Streak router – retrieve the current user's workout streak."""

from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.dependencies import get_current_user
from app.models.user import User
from app.schemas import StreakResponse
from app.services import StreakService

router = APIRouter(prefix="/streaks", tags=["Streaks"])


@router.get("/", response_model=StreakResponse, status_code=status.HTTP_200_OK)
async def get_streak(
    current_user: Annotated[User, Depends(get_current_user)],
) -> StreakResponse:
    """Return the current user's workout streak data."""
    streak = await StreakService.get(user_id=str(current_user.id))
    return StreakResponse.model_validate(streak)
