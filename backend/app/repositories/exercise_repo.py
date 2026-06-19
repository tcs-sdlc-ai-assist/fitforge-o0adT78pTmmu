from typing import Optional

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import DuplicateException, NotFoundException
from app.models.exercise import Exercise


class ExerciseRepository:
    """Data-access layer for the exercises collection."""

    async def create(self, data: dict) -> Exercise:
        """Insert a new exercise document."""
        exercise = Exercise(**data)
        try:
            await exercise.insert()
        except DuplicateKeyError:
            raise DuplicateException(detail="Exercise already exists")
        return exercise

    async def get_by_id(self, exercise_id: str) -> Exercise:
        """Fetch a single exercise by its id."""
        exercise = await Exercise.get(PydanticObjectId(exercise_id))
        if exercise is None:
            raise NotFoundException(detail=f"Exercise {exercise_id} not found")
        return exercise

    async def list_exercises(
        self,
        muscle_group: Optional[str] = None,
        owner_id: Optional[str] = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Exercise], int]:
        """Return a paginated list of exercises with optional filters."""
        query: dict = {}
        if muscle_group is not None:
            query["muscle_group"] = muscle_group
        if owner_id is not None:
            query["owner_id"] = owner_id

        total = await Exercise.find(query).count()
        items = await Exercise.find(query).skip(skip).limit(limit).to_list()
        return items, total

    async def search(
        self,
        query: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Exercise], int]:
        """Full-text / regex search on exercise name."""
        filter_query = {"name": {"$regex": query, "$options": "i"}}
        total = await Exercise.find(filter_query).count()
        items = await Exercise.find(filter_query).skip(skip).limit(limit).to_list()
        return items, total

    async def delete(self, exercise_id: str) -> None:
        """Delete an exercise by id."""
        exercise = await self.get_by_id(exercise_id)
        await exercise.delete()
