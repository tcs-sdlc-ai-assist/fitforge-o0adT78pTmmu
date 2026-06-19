from datetime import datetime
from typing import Optional

from pymongo.errors import DuplicateKeyError

from app.exceptions import DuplicateException
from app.models.streak import Streak


class StreakRepository:
    """Data-access layer for the streaks collection."""

    async def get_by_user(self, user_id: str) -> Optional[Streak]:
        """Fetch the streak record for a user, or None if not found."""
        return await Streak.find_one({"user_id": user_id})

    async def upsert(self, user_id: str, data: dict) -> Streak:
        """Create or update a user's streak record."""
        existing = await Streak.find_one({"user_id": user_id})
        if existing is not None:
            data["updated_at"] = datetime.utcnow()
            await existing.update({"$set": data})
            return await Streak.find_one({"user_id": user_id})  # type: ignore[return-value]

        streak = Streak(user_id=user_id, **data)
        try:
            await streak.insert()
        except DuplicateKeyError:
            raise DuplicateException(detail="Streak already exists for this user")
        return streak
