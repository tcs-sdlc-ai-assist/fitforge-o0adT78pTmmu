from datetime import datetime

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import DuplicateException, NotFoundException
from app.models.workout_plan import WorkoutPlan


class PlanRepository:
    """Data-access layer for the workout_plans collection."""

    async def create(self, data: dict) -> WorkoutPlan:
        """Insert a new workout plan."""
        plan = WorkoutPlan(**data)
        try:
            await plan.insert()
        except DuplicateKeyError:
            raise DuplicateException(detail="Workout plan already exists")
        return plan

    async def get_by_id(self, plan_id: str) -> WorkoutPlan:
        """Fetch a single plan by id."""
        plan = await WorkoutPlan.get(PydanticObjectId(plan_id))
        if plan is None:
            raise NotFoundException(detail=f"Workout plan {plan_id} not found")
        return plan

    async def list_by_owner(
        self,
        owner_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[WorkoutPlan], int]:
        """Return paginated plans belonging to a specific owner."""
        query = {"owner_id": owner_id}
        total = await WorkoutPlan.find(query).count()
        items = await WorkoutPlan.find(query).skip(skip).limit(limit).to_list()
        return items, total

    async def list_templates(
        self,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[WorkoutPlan], int]:
        """Return paginated template plans."""
        query = {"is_template": True}
        total = await WorkoutPlan.find(query).count()
        items = await WorkoutPlan.find(query).skip(skip).limit(limit).to_list()
        return items, total

    async def duplicate(self, plan_id: str, new_owner_id: str) -> WorkoutPlan:
        """Duplicate an existing plan under a new owner."""
        source = await self.get_by_id(plan_id)
        now = datetime.utcnow()
        new_plan = WorkoutPlan(
            name=f"{source.name} (copy)",
            days=source.days,
            owner_id=new_owner_id,
            assigned_to=None,
            is_template=False,
            created_at=now,
            updated_at=now,
        )
        try:
            await new_plan.insert()
        except DuplicateKeyError:
            raise DuplicateException(detail="Duplicated plan conflicts with an existing plan")
        return new_plan

    async def update(self, plan_id: str, data: dict) -> WorkoutPlan:
        """Partially update a plan by id."""
        plan = await self.get_by_id(plan_id)
        data["updated_at"] = datetime.utcnow()
        await plan.update({"$set": data})
        return await self.get_by_id(plan_id)

    async def delete(self, plan_id: str) -> None:
        """Delete a plan by id."""
        plan = await self.get_by_id(plan_id)
        await plan.delete()
