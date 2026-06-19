from typing import Annotated
from fastapi import APIRouter, Depends
from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.goal_schemas import GoalCreate, GoalResponse
from app.services.goal_service import GoalService

router = APIRouter(prefix="/goals", tags=["Goals"])
_service = GoalService()

@router.post("/", response_model=GoalResponse, status_code=201)
async def set_goal(
    data: GoalCreate,
    current_user: Annotated[User, Depends(get_current_user)] = None,
):
    goal = await _service.upsert(str(current_user.id), data)
    return GoalResponse.model_validate(goal, from_attributes=True)

@router.get("/", response_model=GoalResponse)
async def get_goal(
    current_user: Annotated[User, Depends(get_current_user)] = None,
):
    goal = await _service.get(str(current_user.id))
    return GoalResponse.model_validate(goal, from_attributes=True)
