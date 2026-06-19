from datetime import datetime
from typing import Annotated, Optional

from beanie import Document, Indexed
from pydantic import BaseModel, Field


class MacroTargets(BaseModel):
    """Target macronutrient values for a user's goal."""

    calories: Optional[float] = None
    protein: Optional[float] = None
    carbs: Optional[float] = None
    fat: Optional[float] = None


class Goal(Document):
    """User fitness / nutrition goal."""

    user_id: Annotated[str, Indexed(unique=True)]
    target_weight: Optional[float] = None
    macro_targets: Optional[MacroTargets] = None
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "goals"
