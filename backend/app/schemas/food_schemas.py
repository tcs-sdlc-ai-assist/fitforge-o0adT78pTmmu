from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class MacroInfoSchema(BaseModel):
    """Macronutrient breakdown."""

    calories: float
    protein: float
    carbs: float
    fat: float


class CustomFoodCreate(BaseModel):
    """Payload for creating a custom food item."""

    name: str
    macros: MacroInfoSchema


class FoodResponse(BaseModel):
    """Food item returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    macros: MacroInfoSchema
    owner_id: Optional[str] = None
    food_type: str


class FoodSearchResponse(BaseModel):
    """Paginated food search results."""

    items: List[FoodResponse]
    total: int
