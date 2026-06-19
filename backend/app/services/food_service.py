"""Service layer for food search and custom food creation."""

from app.adapters.food_api_adapter import FoodAPIAdapter
from app.models.food import Food
from app.repositories.food_repo import FoodRepository
from app.schemas.food_schemas import CustomFoodCreate

_FALLBACK_THRESHOLD = 5


class FoodService:
    """Business logic for searching and managing food items."""

    def __init__(self) -> None:
        self._repo = FoodRepository()
        self._api = FoodAPIAdapter()

    async def search(
        self,
        query: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Food], int]:
        """Search the local database first; fall back to the external API when
        the local result set is small (fewer than ``_FALLBACK_THRESHOLD`` items).
        """
        items, total = await self._repo.search(query, skip=skip, limit=limit)

        if total < _FALLBACK_THRESHOLD:
            api_items = await self._api.search(query)
            if api_items:
                # Persist API results so future searches find them locally
                for food in api_items:
                    try:
                        await food.insert()
                    except Exception:
                        # Duplicate or other insert error – skip silently
                        pass
                # Re-query to include newly inserted items
                items, total = await self._repo.search(query, skip=skip, limit=limit)

        return items, total

    async def create_custom(self, data: CustomFoodCreate, owner_id: str) -> Food:
        """Create a custom food item owned by a user."""
        return await self._repo.create_custom(
            data=data.model_dump(),
            owner_id=owner_id,
        )

    async def get(self, food_id: str) -> Food:
        """Retrieve a single food item by id."""
        return await self._repo.get_by_id(food_id)
