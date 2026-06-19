"""Reminder service – create and list user reminders."""

from app.models.reminder import Reminder
from app.schemas.reminder_schemas import ReminderCreate


class ReminderService:
    """Business logic for reminders.

    Uses the ``Reminder`` Beanie document directly (no dedicated repository)
    because reminder persistence is straightforward CRUD.
    """

    @staticmethod
    async def create(data: ReminderCreate, user_id: str) -> Reminder:
        """Create a new reminder for the given user."""
        reminder = Reminder(
            user_id=user_id,
            scheduled_for=data.scheduled_for,
            reminder_type=data.reminder_type,
        )
        await reminder.insert()
        return reminder

    @staticmethod
    async def list_by_user(user_id: str) -> list[Reminder]:
        """Return all reminders belonging to a user."""
        return await Reminder.find(Reminder.user_id == user_id).to_list()
