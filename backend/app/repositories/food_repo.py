from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import DuplicateException, NotFoundException
from app.models.food import Food


class FoodRepository:
    """Data-access layer for the foods collection."""

    async def search(
        self,
        query: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Food], int]:
        """Search foods by name (case-insensitive regex)."""
        filter_query = {"name": {"$regex": query, "$options": "i"}}
        total = await Food.find(filter_query).count()
        items = await Food.find(filter_query).skip(skip).limit(limit).to_list()
        return items, total

    async def create_custom(self, data: dict, owner_id: str) -> Food:
        """Create a custom food item owned by a user."""
        food = Food(**data, owner_id=owner_id, food_type="custom")
        try:
            await food.insert()
        except DuplicateKeyError:
            raise DuplicateException(detail="Food item already exists")
        return food

    async def get_by_id(self, food_id: str) -> Food:
        """Fetch a single food by id."""
        food = await Food.get(PydanticObjectId(food_id))
        if food is None:
            raise NotFoundException(detail=f"Food {food_id} not found")
        return food
