"""Workout-plan service – CRUD, duplication, and template listing."""

from app.exceptions import ForbiddenException
from app.models.workout_plan import WorkoutPlan
from app.repositories.plan_repo import PlanRepository
from app.schemas.plan_schemas import PlanCreate

_repo = PlanRepository()


class PlanService:
    """Business logic for workout plans, delegating persistence to ``PlanRepository``."""

    @staticmethod
    async def create(data: PlanCreate, owner_id: str) -> WorkoutPlan:
        """Create a new workout plan owned by the given user."""
        payload = data.model_dump()
        payload["owner_id"] = owner_id
        return await _repo.create(payload)

    @staticmethod
    async def get(plan_id: str) -> WorkoutPlan:
        """Return a single workout plan by id."""
        return await _repo.get_by_id(plan_id)

    @staticmethod
    async def list_by_owner(
        owner_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[WorkoutPlan], int]:
        """Return paginated plans belonging to a specific owner."""
        return await _repo.list_by_owner(owner_id=owner_id, skip=skip, limit=limit)

    @staticmethod
    async def list_templates(
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[WorkoutPlan], int]:
        """Return paginated template plans."""
        return await _repo.list_templates(skip=skip, limit=limit)

    @staticmethod
    async def duplicate(plan_id: str, owner_id: str) -> WorkoutPlan:
        """Duplicate an existing plan under a new owner."""
        return await _repo.duplicate(plan_id=plan_id, new_owner_id=owner_id)

    @staticmethod
    async def update(plan_id: str, data: PlanCreate, owner_id: str) -> WorkoutPlan:
        """Update a plan after verifying ownership.

        Raises ``ForbiddenException`` if the caller does not own the plan.
        """
        plan = await _repo.get_by_id(plan_id)
        if plan.owner_id != owner_id:
            raise ForbiddenException(detail="You do not own this workout plan")
        return await _repo.update(plan_id, data.model_dump())

    @staticmethod
    async def delete(plan_id: str, owner_id: str) -> None:
        """Delete a plan after verifying ownership.

        Raises ``ForbiddenException`` if the caller does not own the plan.
        """
        plan = await _repo.get_by_id(plan_id)
        if plan.owner_id != owner_id:
            raise ForbiddenException(detail="You do not own this workout plan")
        await _repo.delete(plan_id)
