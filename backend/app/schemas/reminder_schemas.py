from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ReminderCreate(BaseModel):
    """Payload for creating a new reminder."""

    scheduled_for: datetime
    reminder_type: str


class ReminderResponse(BaseModel):
    """Reminder returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    scheduled_for: datetime
    reminder_type: str
    sent: bool
    created_at: datetime
