"""Streak service – track consecutive-day workout streaks."""

from datetime import date, timedelta

from app.models.streak import Streak
from app.repositories.streak_repo import StreakRepository

_repo = StreakRepository()


class StreakService:
    """Business logic for workout streaks."""

    @staticmethod
    async def get(user_id: str) -> Streak:
        """Return the streak record for a user, creating a default if none exists."""
        streak = await _repo.get_by_user(user_id)
        if streak is None:
            streak = await _repo.upsert(user_id, {
                "current_streak": 0,
                "longest_streak": 0,
                "last_logged_date": None,
            })
        return streak

    @staticmethod
    async def update_on_log(user_id: str, log_date: date) -> Streak:
        """Update the user's streak based on a new workout log date.

        Rules:
        - If ``last_logged_date`` equals ``log_date``: no-op (already counted).
        - If ``last_logged_date`` equals ``log_date - 1 day``: increment current streak.
        - Otherwise: reset current streak to 1.
        - Update ``longest_streak`` if current exceeds it.
        """
        streak = await _repo.get_by_user(user_id)

        if streak is None:
            return await _repo.upsert(user_id, {
                "current_streak": 1,
                "longest_streak": 1,
                "last_logged_date": log_date,
            })

        if streak.last_logged_date == log_date:
            return streak

        if streak.last_logged_date == log_date - timedelta(days=1):
            new_current = streak.current_streak + 1
        else:
            new_current = 1

        new_longest = max(streak.longest_streak, new_current)

        return await _repo.upsert(user_id, {
            "current_streak": new_current,
            "longest_streak": new_longest,
            "last_logged_date": log_date,
        })
