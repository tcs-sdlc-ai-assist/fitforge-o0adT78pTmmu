"""Service layer for user-goal operations."""

from typing import Optional

from app.exceptions import NotFoundException
from app.models.goal import Goal
from app.repositories.goal_repo import GoalRepository
from app.schemas.goal_schemas import GoalCreate


class GoalService:
    """Business logic for fitness / nutrition goals."""

    def __init__(self) -> None:
        self._repo = GoalRepository()

    async def upsert(self, user_id: str, data: GoalCreate) -> Goal:
        """Create or update the goal for the given user."""
        payload: dict = data.model_dump(exclude_none=True)
        return await self._repo.upsert(user_id=user_id, data=payload)

    async def get(self, user_id: str) -> Goal:
        """Fetch the goal for a user; raises 404 if none exists."""
        goal: Optional[Goal] = await self._repo.get_by_user(user_id)
        if goal is None:
            raise NotFoundException(detail=f"No goal found for user {user_id}")
        return goal
