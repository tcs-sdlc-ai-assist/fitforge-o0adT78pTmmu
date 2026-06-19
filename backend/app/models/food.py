from typing import Annotated, Optional

from beanie import Document, Indexed
from pydantic import BaseModel


class MacroInfo(BaseModel):
    """Macronutrient breakdown."""

    calories: float = 0.0
    protein: float = 0.0
    carbs: float = 0.0
    fat: float = 0.0


class Food(Document):
    """Food item with macro information."""

    name: Annotated[str, Indexed()]
    macros: MacroInfo = MacroInfo()
    owner_id: Annotated[Optional[str], Indexed()] = None
    food_type: Annotated[str, Indexed()]  # 'db' | 'custom'

    class Settings:
        name = "foods"
