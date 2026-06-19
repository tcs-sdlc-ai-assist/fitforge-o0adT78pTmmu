"""Reminder router – create and list user reminders."""

from typing import Annotated, List

from fastapi import APIRouter, Depends, status

from app.dependencies import get_current_user
from app.models.user import User
from app.schemas import ReminderCreate, ReminderResponse
from app.services import ReminderService

router = APIRouter(prefix="/reminders", tags=["Reminders"])


@router.post("/", response_model=ReminderResponse, status_code=status.HTTP_201_CREATED)
async def create_reminder(
    data: ReminderCreate,
    current_user: Annotated[User, Depends(get_current_user)],
) -> ReminderResponse:
    """Create a new reminder for the current user."""
    reminder = await ReminderService.create(data, user_id=str(current_user.id))
    return ReminderResponse.model_validate(reminder)


@router.get("/", response_model=List[ReminderResponse], status_code=status.HTTP_200_OK)
async def list_reminders(
    current_user: Annotated[User, Depends(get_current_user)],
) -> List[ReminderResponse]:
    """Return all reminders belonging to the current user."""
    reminders = await ReminderService.list_by_user(user_id=str(current_user.id))
    return [ReminderResponse.model_validate(r) for r in reminders]
