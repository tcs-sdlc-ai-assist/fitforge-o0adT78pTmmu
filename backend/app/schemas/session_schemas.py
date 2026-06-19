from datetime import datetime
from typing import List

from pydantic import BaseModel, ConfigDict


class SetLogCreate(BaseModel):
    """Payload for logging a single set."""

    set_number: int
    weight: float
    reps: int


class SessionCreate(BaseModel):
    """Payload for starting a new workout session."""

    plan_id: str


class SessionResponse(BaseModel):
    """Workout session returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    plan_id: str
    user_id: str
    date: datetime
    sets: list
    completed: bool
    total_volume: float
    estimated_1rm: float
    created_at: datetime
