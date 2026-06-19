from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class StreakResponse(BaseModel):
    """User workout streak data returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    user_id: str
    current_streak: int
    longest_streak: int
    last_logged_date: Optional[date] = None
    updated_at: datetime
