"""Plan router – CRUD, templates, and duplication for workout plans."""

from typing import Annotated, List

from fastapi import APIRouter, Depends, Response, status

from app.dependencies import PaginationParams, get_current_user
from app.models.user import User
from app.schemas import PlanCreate, PlanResponse
from app.services import PlanService

router = APIRouter(prefix="/plans", tags=["Plans"])


@router.get("/templates", response_model=List[PlanResponse], status_code=status.HTTP_200_OK)
async def list_templates(
    current_user: Annotated[User, Depends(get_current_user)],
    pagination: Annotated[PaginationParams, Depends()],
) -> List[PlanResponse]:
    """Return paginated template plans."""
    items, _total = await PlanService.list_templates(
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return [PlanResponse.model_validate(p) for p in items]


@router.post("/", response_model=PlanResponse, status_code=status.HTTP_201_CREATED)
async def create_plan(
    data: PlanCreate,
    current_user: Annotated[User, Depends(get_current_user)],
) -> PlanResponse:
    """Create a new workout plan."""
    plan = await PlanService.create(data, owner_id=str(current_user.id))
    return PlanResponse.model_validate(plan)


@router.get("/", response_model=List[PlanResponse], status_code=status.HTTP_200_OK)
async def list_plans(
    current_user: Annotated[User, Depends(get_current_user)],
    pagination: Annotated[PaginationParams, Depends()],
) -> List[PlanResponse]:
    """Return the current user's workout plans."""
    items, _total = await PlanService.list_by_owner(
        owner_id=str(current_user.id),
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return [PlanResponse.model_validate(p) for p in items]


@router.get("/{plan_id}", response_model=PlanResponse, status_code=status.HTTP_200_OK)
async def get_plan(
    plan_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> PlanResponse:
    """Return a single workout plan by id."""
    plan = await PlanService.get(plan_id)
    return PlanResponse.model_validate(plan)


@router.post("/{plan_id}/duplicate", response_model=PlanResponse, status_code=status.HTTP_201_CREATED)
async def duplicate_plan(
    plan_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> PlanResponse:
    """Duplicate an existing plan under the current user."""
    plan = await PlanService.duplicate(plan_id, owner_id=str(current_user.id))
    return PlanResponse.model_validate(plan)


@router.delete("/{plan_id}", response_model=None, status_code=status.HTTP_204_NO_CONTENT)
async def delete_plan(
    plan_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> Response:
    """Delete a workout plan (owner only)."""
    await PlanService.delete(plan_id, owner_id=str(current_user.id))
    return Response(status_code=status.HTTP_204_NO_CONTENT)
