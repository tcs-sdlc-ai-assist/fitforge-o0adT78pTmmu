from datetime import date, datetime
from typing import Annotated, Optional

from beanie import Document, Indexed
from pydantic import Field


class Streak(Document):
    """Tracks a user's consecutive-day workout streak."""

    user_id: Annotated[str, Indexed(unique=True)]
    current_streak: int = 0
    longest_streak: int = 0
    last_logged_date: Optional[date] = None
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "streaks"
