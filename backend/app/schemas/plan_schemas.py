from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class PlanExerciseSchema(BaseModel):
    """Single exercise slot inside a plan day."""

    exercise_id: str
    sets: int
    reps: int
    target_weight: float


class PlanDaySchema(BaseModel):
    """One training day within a workout plan."""

    day: str
    exercises: List[PlanExerciseSchema]


class PlanCreate(BaseModel):
    """Payload for creating a new workout plan."""

    name: str
    days: List[PlanDaySchema]
    is_template: bool = False


class PlanResponse(BaseModel):
    """Workout plan returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    days: List[PlanDaySchema]
    owner_id: str
    assigned_to: Optional[str] = None
    is_template: bool
    created_at: datetime
    updated_at: datetime
