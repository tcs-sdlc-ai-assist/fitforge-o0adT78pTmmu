from datetime import datetime
from typing import Optional

from pymongo.errors import DuplicateKeyError

from app.exceptions import DuplicateException
from app.models.goal import Goal


class GoalRepository:
    """Data-access layer for the goals collection."""

    async def upsert(self, user_id: str, data: dict) -> Goal:
        """Create or update a user's goal."""
        existing = await Goal.find_one({"user_id": user_id})
        if existing is not None:
            data["updated_at"] = datetime.utcnow()
            await existing.update({"$set": data})
            return await Goal.find_one({"user_id": user_id})  # type: ignore[return-value]

        goal = Goal(user_id=user_id, **data)
        try:
            await goal.insert()
        except DuplicateKeyError:
            raise DuplicateException(detail="Goal already exists for this user")
        return goal

    async def get_by_user(self, user_id: str) -> Optional[Goal]:
        """Fetch the goal for a user, or None if not set."""
        return await Goal.find_one({"user_id": user_id})
