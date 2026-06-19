from datetime import datetime

from app.models.meal import Meal


class MealRepository:
    """Data-access layer for the meals collection."""

    async def create(self, data: dict) -> Meal:
        """Insert a new meal document."""
        meal = Meal(**data)
        await meal.insert()
        return meal

    async def get_by_user_and_date(
        self,
        user_id: str,
        date: datetime,
    ) -> list[Meal]:
        """Return all meals for a user on a specific date."""
        start = datetime(date.year, date.month, date.day)
        end = datetime(date.year, date.month, date.day, 23, 59, 59)
        return await Meal.find(
            {"user_id": user_id, "date": {"$gte": start, "$lte": end}},
        ).to_list()

    async def get_macro_totals(self, user_id: str, date: datetime) -> dict:
        """Aggregate macro totals for a user on a specific date."""
        start = datetime(date.year, date.month, date.day)
        end = datetime(date.year, date.month, date.day, 23, 59, 59)

        pipeline = [
            {"$match": {"user_id": user_id, "date": {"$gte": start, "$lte": end}}},
            {
                "$group": {
                    "_id": None,
                    "calories": {"$sum": "$macro_totals.calories"},
                    "protein": {"$sum": "$macro_totals.protein"},
                    "carbs": {"$sum": "$macro_totals.carbs"},
                    "fat": {"$sum": "$macro_totals.fat"},
                }
            },
        ]
        results = await Meal.aggregate(pipeline).to_list()
        if not results:
            return {"calories": 0.0, "protein": 0.0, "carbs": 0.0, "fat": 0.0}
        row = results[0]
        return {
            "calories": row.get("calories", 0.0),
            "protein": row.get("protein", 0.0),
            "carbs": row.get("carbs", 0.0),
            "fat": row.get("fat", 0.0),
        }
