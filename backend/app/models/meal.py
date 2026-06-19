from datetime import datetime
from typing import Annotated, List

from beanie import Document, Indexed
from pydantic import BaseModel, Field

from app.models.food import MacroInfo


class MealFood(BaseModel):
    """A food entry within a meal."""

    food_id: str
    name: str
    qty: float = 0.0  # grams
    macros: MacroInfo = MacroInfo()


class Meal(Document):
    """Daily meal log for a user."""

    user_id: Annotated[str, Indexed()]
    date: Annotated[datetime, Indexed()]
    foods: List[MealFood] = []
    macro_totals: MacroInfo = MacroInfo()
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "meals"
