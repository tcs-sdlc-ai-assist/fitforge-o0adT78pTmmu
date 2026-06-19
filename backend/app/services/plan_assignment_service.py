"""Service layer for plan assignment management."""

from app.exceptions import ForbiddenException
from app.models.plan_assignment import PlanAssignment
from app.repositories.coach_link_repo import CoachClientLinkRepository
from app.repositories.plan_assignment_repo import PlanAssignmentRepository


class PlanAssignmentService:
    """Business logic for assigning workout plans from a coach to a client."""

    def __init__(self) -> None:
        self._repo = PlanAssignmentRepository()
        self._link_repo = CoachClientLinkRepository()

    async def assign(
        self,
        coach_id: str,
        client_id: str,
        plan_id: str,
    ) -> PlanAssignment:
        """Assign a plan to a client.

        Raises ``ForbiddenException`` when no active link exists between the
        coach and the client.
        """
        active_link = await self._link_repo.find_active_link(coach_id, client_id)
        if active_link is None or active_link.status != "active":
            raise ForbiddenException(
                detail="No active coach-client link exists between these users"
            )
        return await self._repo.create(
            coach_id=coach_id,
            client_id=client_id,
            plan_id=plan_id,
        )

    async def list_by_client(
        self,
        client_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[PlanAssignment], int]:
        """Return paginated plan assignments for a client."""
        return await self._repo.list_by_client(client_id, skip=skip, limit=limit)

    async def list_by_coach(
        self,
        coach_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[PlanAssignment], int]:
        """Return paginated plan assignments created by a coach."""
        return await self._repo.list_by_coach(coach_id, skip=skip, limit=limit)
