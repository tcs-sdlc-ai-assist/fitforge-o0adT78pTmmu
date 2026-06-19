"""Service layer for meal logging and daily macro tracking."""

from datetime import datetime

from app.exceptions import NotFoundException
from app.models.food import MacroInfo
from app.models.meal import Meal, MealFood
from app.repositories.food_repo import FoodRepository
from app.repositories.meal_repo import MealRepository
from app.schemas.meal_schemas import MealCreate
from app.utils.calculations import calculate_macro_totals


class MealService:
    """Business logic for logging meals and retrieving daily nutrition data."""

    def __init__(self) -> None:
        self._meal_repo = MealRepository()
        self._food_repo = FoodRepository()

    async def log_meal(self, data: MealCreate, user_id: str) -> Meal:
        """Log a meal for a user.

        Looks up each food by id, builds a ``MealFood`` list with per-item
        macros, calculates aggregate macro totals, and persists the meal.
        """
        meal_foods: list[MealFood] = []
        food_dicts: list[dict] = []

        for entry in data.foods:
            food = await self._food_repo.get_by_id(entry.food_id)
            meal_food = MealFood(
                food_id=str(food.id),
                name=food.name,
                qty=entry.qty,
                macros=MacroInfo(
                    calories=food.macros.calories,
                    protein=food.macros.protein,
                    carbs=food.macros.carbs,
                    fat=food.macros.fat,
                ),
            )
            meal_foods.append(meal_food)
            food_dicts.append({
                "qty": entry.qty,
                "macros": {
                    "calories": food.macros.calories,
                    "protein": food.macros.protein,
                    "carbs": food.macros.carbs,
                    "fat": food.macros.fat,
                },
            })

        totals = calculate_macro_totals(food_dicts)

        meal_date = datetime.fromisoformat(data.date)

        meal_data = {
            "user_id": user_id,
            "date": meal_date,
            "foods": [mf.model_dump() for mf in meal_foods],
            "macro_totals": MacroInfo(**totals).model_dump(),
        }

        return await self._meal_repo.create(meal_data)

    async def get_meals(self, user_id: str, date: datetime) -> list[Meal]:
        """Return all meals for a user on a given date."""
        return await self._meal_repo.get_by_user_and_date(user_id, date)

    async def get_daily_macros(self, user_id: str, date: datetime) -> dict:
        """Return aggregated macro totals for a user on a given date."""
        return await self._meal_repo.get_macro_totals(user_id, date)
