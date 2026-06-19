from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class ExerciseCreate(BaseModel):
    """Payload for creating a new exercise."""

    name: str
    muscle_group: str
    equipment: str


class ExerciseResponse(BaseModel):
    """Single exercise returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    muscle_group: str
    equipment: str
    owner_id: Optional[str] = None
    created_at: datetime


class ExerciseListResponse(BaseModel):
    """Paginated list of exercises."""

    items: List[ExerciseResponse]
    total: int
