"""Exercise service – CRUD operations for the exercise catalogue."""

from typing import Optional

from app.exceptions import ForbiddenException
from app.models.exercise import Exercise
from app.repositories.exercise_repo import ExerciseRepository
from app.schemas.exercise_schemas import ExerciseCreate

_repo = ExerciseRepository()


class ExerciseService:
    """Business logic for exercises, delegating persistence to ``ExerciseRepository``."""

    @staticmethod
    async def create(data: ExerciseCreate, owner_id: str) -> Exercise:
        """Create a new exercise owned by the given user."""
        payload = data.model_dump()
        payload["owner_id"] = owner_id
        return await _repo.create(payload)

    @staticmethod
    async def get(exercise_id: str) -> Exercise:
        """Return a single exercise by id."""
        return await _repo.get_by_id(exercise_id)

    @staticmethod
    async def list_exercises(
        muscle_group: Optional[str] = None,
        owner_id: Optional[str] = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Exercise], int]:
        """Return a paginated, optionally filtered list of exercises."""
        return await _repo.list_exercises(
            muscle_group=muscle_group,
            owner_id=owner_id,
            skip=skip,
            limit=limit,
        )

    @staticmethod
    async def search(
        query: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Exercise], int]:
        """Search exercises by name (case-insensitive regex)."""
        return await _repo.search(query=query, skip=skip, limit=limit)

    @staticmethod
    async def delete(exercise_id: str, owner_id: str) -> None:
        """Delete an exercise after verifying ownership.

        Raises ``ForbiddenException`` if the caller does not own the exercise.
        """
        exercise = await _repo.get_by_id(exercise_id)
        if exercise.owner_id != owner_id:
            raise ForbiddenException(detail="You do not own this exercise")
        await _repo.delete(exercise_id)
