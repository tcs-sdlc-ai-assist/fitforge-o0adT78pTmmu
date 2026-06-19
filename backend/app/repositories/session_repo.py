from datetime import datetime

from beanie import PydanticObjectId

from app.exceptions import NotFoundException
from app.models.session import Session, SetLog


class SessionRepository:
    """Data-access layer for the sessions collection."""

    async def create(self, data: dict) -> Session:
        """Insert a new workout session."""
        session = Session(**data)
        await session.insert()
        return session

    async def get_by_id(self, session_id: str) -> Session:
        """Fetch a single session by id."""
        session = await Session.get(PydanticObjectId(session_id))
        if session is None:
            raise NotFoundException(detail=f"Session {session_id} not found")
        return session

    async def get_by_user_and_date(
        self,
        user_id: str,
        date: datetime,
    ) -> list[Session]:
        """Return all sessions for a user on a specific date."""
        start = datetime(date.year, date.month, date.day)
        end = datetime(date.year, date.month, date.day, 23, 59, 59)
        return await Session.find(
            {"user_id": user_id, "date": {"$gte": start, "$lte": end}},
        ).to_list()

    async def list_by_user(
        self,
        user_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Session], int]:
        """Return paginated sessions for a user."""
        query = {"user_id": user_id}
        total = await Session.find(query).count()
        items = (
            await Session.find(query)
            .sort("-date")
            .skip(skip)
            .limit(limit)
            .to_list()
        )
        return items, total

    async def add_set(self, session_id: str, set_log: dict) -> Session:
        """Append a set log to an existing session."""
        session = await self.get_by_id(session_id)
        log_entry = SetLog(**set_log)
        await session.update({"$push": {"sets": log_entry.model_dump()}})
        return await self.get_by_id(session_id)

    async def complete(
        self,
        session_id: str,
        total_volume: float,
        estimated_1rm: float,
    ) -> Session:
        """Mark a session as completed with summary stats."""
        session = await self.get_by_id(session_id)
        await session.update(
            {
                "$set": {
                    "completed": True,
                    "total_volume": total_volume,
                    "estimated_1rm": estimated_1rm,
                }
            }
        )
        return await self.get_by_id(session_id)

    async def list_by_plan_and_user(
        self,
        plan_id: str,
        user_id: str,
    ) -> list[Session]:
        """Return all sessions for a given plan and user."""
        return await Session.find(
            {"plan_id": plan_id, "user_id": user_id},
        ).sort("-date").to_list()
