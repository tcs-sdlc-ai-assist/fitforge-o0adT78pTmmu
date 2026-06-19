from datetime import datetime
from typing import Annotated, List, Optional

from beanie import Document, Indexed
from pydantic import BaseModel, Field


class PlanExercise(BaseModel):
    """Single exercise slot inside a plan day."""

    exercise_id: str
    sets: int = 0
    reps: int = 0
    target_weight: float = 0.0


class PlanDay(BaseModel):
    """One training day within a workout plan."""

    day: str
    exercises: List[PlanExercise] = []


class WorkoutPlan(Document):
    """User or coach-created workout plan."""

    name: str
    days: List[PlanDay] = []
    owner_id: Annotated[str, Indexed()]
    assigned_to: Optional[str] = None
    is_template: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "workout_plans"
