from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class MacroTargetsSchema(BaseModel):
    """Target macronutrient values for a user's goal."""

    calories: Optional[float] = None
    protein: Optional[float] = None
    carbs: Optional[float] = None
    fat: Optional[float] = None


class GoalCreate(BaseModel):
    """Payload for creating or updating a fitness goal."""

    target_weight: Optional[float] = None
    macro_targets: Optional[MacroTargetsSchema] = None


class GoalResponse(BaseModel):
    """User goal returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    target_weight: Optional[float] = None
    macro_targets: Optional[MacroTargetsSchema] = None
    updated_at: datetime
