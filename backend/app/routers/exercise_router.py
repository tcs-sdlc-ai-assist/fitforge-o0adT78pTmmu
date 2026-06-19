"""Exercise router – CRUD and search for the exercise catalogue."""

from typing import Annotated, Optional

from fastapi import APIRouter, Depends, Query, Response, status

from app.dependencies import PaginationParams, get_current_user
from app.models.user import User
from app.schemas import ExerciseCreate, ExerciseListResponse, ExerciseResponse
from app.services import ExerciseService

router = APIRouter(prefix="/exercises", tags=["Exercises"])


@router.get("/", response_model=ExerciseListResponse, status_code=status.HTTP_200_OK)
async def list_exercises(
    current_user: Annotated[User, Depends(get_current_user)],
    pagination: Annotated[PaginationParams, Depends()],
    muscle_group: Optional[str] = Query(None, description="Filter by muscle group"),
    search: Optional[str] = Query(None, description="Search exercises by name"),
) -> ExerciseListResponse:
    """Return a paginated, optionally filtered list of exercises."""
    if search:
        items, total = await ExerciseService.search(
            query=search,
            skip=pagination.skip,
            limit=pagination.limit,
        )
    else:
        items, total = await ExerciseService.list_exercises(
            muscle_group=muscle_group,
            skip=pagination.skip,
            limit=pagination.limit,
        )
    return ExerciseListResponse(
        items=[ExerciseResponse.model_validate(e) for e in items],
        total=total,
    )


@router.post("/", response_model=ExerciseResponse, status_code=status.HTTP_201_CREATED)
async def create_exercise(
    data: ExerciseCreate,
    current_user: Annotated[User, Depends(get_current_user)],
) -> ExerciseResponse:
    """Create a new exercise owned by the current user."""
    exercise = await ExerciseService.create(data, owner_id=str(current_user.id))
    return ExerciseResponse.model_validate(exercise)


@router.delete("/{exercise_id}", response_model=None, status_code=status.HTTP_204_NO_CONTENT)
async def delete_exercise(
    exercise_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> Response:
    """Delete an exercise (owner only)."""
    await ExerciseService.delete(exercise_id, owner_id=str(current_user.id))
    return Response(status_code=status.HTTP_204_NO_CONTENT)
