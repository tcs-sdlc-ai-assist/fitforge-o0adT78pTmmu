"""Service layer for calculating client adherence to assigned plans."""

from app.repositories.plan_assignment_repo import PlanAssignmentRepository
from app.repositories.session_repo import SessionRepository


class AdherenceService:
    """Calculates how well a client is adhering to their assigned workout plans."""

    def __init__(self) -> None:
        self._assignment_repo = PlanAssignmentRepository()
        self._session_repo = SessionRepository()

    async def calculate(self, client_id: str, coach_id: str) -> dict:
        """Compute adherence stats for a client across all plans assigned by a coach.

        Returns a dict with ``client_id``, ``total_assigned``, ``total_completed``,
        and ``adherence_percentage``.
        """
        assignments, _ = await self._assignment_repo.list_by_client(
            client_id, skip=0, limit=10000
        )

        # Filter to assignments from the requesting coach
        coach_assignments = [a for a in assignments if a.coach_id == coach_id]
        total_assigned = len(coach_assignments)

        total_completed = 0
        for assignment in coach_assignments:
            sessions = await self._session_repo.list_by_plan_and_user(
                plan_id=assignment.plan_id,
                user_id=client_id,
            )
            completed = sum(1 for s in sessions if s.completed)
            total_completed += completed

        adherence_percentage = 0.0
        if total_assigned > 0:
            adherence_percentage = round((total_completed / total_assigned) * 100, 2)

        return {
            "client_id": client_id,
            "total_assigned": total_assigned,
            "total_completed": total_completed,
            "adherence_percentage": adherence_percentage,
        }
