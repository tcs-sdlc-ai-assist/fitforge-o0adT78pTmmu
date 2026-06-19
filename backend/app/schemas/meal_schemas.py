from datetime import datetime
from typing import List

from pydantic import BaseModel, ConfigDict

from app.schemas.food_schemas import MacroInfoSchema


class MealFoodCreate(BaseModel):
    """Single food entry when logging a meal."""

    food_id: str
    qty: float


class MealCreate(BaseModel):
    """Payload for logging a meal."""

    date: str
    foods: List[MealFoodCreate]


class MealFoodResponse(BaseModel):
    """Food entry within a meal response."""

    food_id: str
    name: str
    qty: float
    macros: MacroInfoSchema


class MealResponse(BaseModel):
    """Meal returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    date: str
    foods: List[MealFoodResponse]
    macro_totals: MacroInfoSchema
    created_at: datetime


class MacroTotalsResponse(BaseModel):
    """Aggregated macro totals for a given date."""

    date: str
    totals: MacroInfoSchema
