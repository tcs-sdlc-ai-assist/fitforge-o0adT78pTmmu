from datetime import datetime
from typing import Annotated

from beanie import Document, Indexed
from pydantic import Field


class Reminder(Document):
    """Scheduled reminder for a workout or meal."""

    user_id: Annotated[str, Indexed()]
    scheduled_for: datetime
    reminder_type: Annotated[str, Indexed()]  # 'workout' | 'meal'
    sent: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "reminders"
