"""Workout-session service – start, log sets, complete, and list sessions."""

from datetime import datetime, timezone

from app.exceptions import ForbiddenException
from app.models.session import Session
from app.repositories.session_repo import SessionRepository
from app.schemas.session_schemas import SetLogCreate
from app.utils.calculations import calculate_1rm, calculate_volume


_repo = SessionRepository()


class SessionService:
    """Business logic for workout sessions, delegating persistence to ``SessionRepository``."""

    @staticmethod
    async def start(plan_id: str, user_id: str) -> Session:
        """Create a new workout session for today."""
        payload = {
            "plan_id": plan_id,
            "user_id": user_id,
            "date": datetime.now(timezone.utc),
        }
        return await _repo.create(payload)

    @staticmethod
    async def log_set(session_id: str, set_data: SetLogCreate, user_id: str) -> Session:
        """Append a set to the session, then recalculate volume and estimated 1RM.

        Raises ``ForbiddenException`` if the caller does not own the session.
        """
        session = await _repo.get_by_id(session_id)
        if session.user_id != user_id:
            raise ForbiddenException(detail="You do not own this session")

        session = await _repo.add_set(session_id, set_data.model_dump())

        sets_dicts = [s.model_dump() for s in session.sets]
        total_volume = calculate_volume(sets_dicts)

        best_1rm: float = 0.0
        for s in session.sets:
            estimated = calculate_1rm(s.weight, s.reps)
            if estimated > best_1rm:
                best_1rm = estimated

        session = await _repo.complete(
            session_id,
            total_volume=total_volume,
            estimated_1rm=best_1rm,
        )
        return session

    @staticmethod
    async def complete(session_id: str, user_id: str) -> Session:
        """Mark a session as completed and update the user's streak.

        Raises ``ForbiddenException`` if the caller does not own the session.
        """
        session = await _repo.get_by_id(session_id)
        if session.user_id != user_id:
            raise ForbiddenException(detail="You do not own this session")

        sets_dicts = [s.model_dump() for s in session.sets]
        total_volume = calculate_volume(sets_dicts)

        best_1rm: float = 0.0
        for s in session.sets:
            estimated = calculate_1rm(s.weight, s.reps)
            if estimated > best_1rm:
                best_1rm = estimated

        session = await _repo.complete(
            session_id,
            total_volume=total_volume,
            estimated_1rm=best_1rm,
        )

        # Update the user's workout streak
        from app.services.streak_service import StreakService

        log_date = session.date.date()
        await StreakService.update_on_log(user_id=user_id, log_date=log_date)

        return session

    @staticmethod
    async def list_by_user(
        user_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Session], int]:
        """Return paginated sessions for a user."""
        return await _repo.list_by_user(user_id=user_id, skip=skip, limit=limit)

    @staticmethod
    async def get(session_id: str) -> Session:
        """Return a single session by id."""
        return await _repo.get_by_id(session_id)
