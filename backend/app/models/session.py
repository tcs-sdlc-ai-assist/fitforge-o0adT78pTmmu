from datetime import datetime
from typing import Annotated, List

from beanie import Document, Indexed
from pydantic import BaseModel, Field


class SetLog(BaseModel):
    """One logged set within a session."""

    set_number: int
    weight: float = 0.0
    reps: int = 0
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class Session(Document):
    """A single workout session logged by a user."""

    plan_id: Annotated[str, Indexed()]
    user_id: Annotated[str, Indexed()]
    date: Annotated[datetime, Indexed()]
    sets: List[SetLog] = []
    completed: bool = False
    total_volume: float = 0.0
    estimated_1rm: float = 0.0
    offline_synced: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "sessions"
