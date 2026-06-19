from pymongo.errors import DuplicateKeyError

from app.exceptions import DuplicateException
from app.models.plan_assignment import PlanAssignment


class PlanAssignmentRepository:
    """Data-access layer for the plan_assignments collection."""

    async def create(
        self,
        coach_id: str,
        client_id: str,
        plan_id: str,
    ) -> PlanAssignment:
        """Create a new plan assignment."""
        assignment = PlanAssignment(
            coach_id=coach_id,
            client_id=client_id,
            plan_id=plan_id,
        )
        try:
            await assignment.insert()
        except DuplicateKeyError:
            raise DuplicateException(detail="Plan assignment already exists")
        return assignment

    async def list_by_client(
        self,
        client_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[PlanAssignment], int]:
        """Return paginated assignments for a client."""
        query = {"client_id": client_id}
        total = await PlanAssignment.find(query).count()
        items = (
            await PlanAssignment.find(query)
            .sort("-assigned_at")
            .skip(skip)
            .limit(limit)
            .to_list()
        )
        return items, total

    async def list_by_coach(
        self,
        coach_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[PlanAssignment], int]:
        """Return paginated assignments created by a coach."""
        query = {"coach_id": coach_id}
        total = await PlanAssignment.find(query).count()
        items = (
            await PlanAssignment.find(query)
            .sort("-assigned_at")
            .skip(skip)
            .limit(limit)
            .to_list()
        )
        return items, total
