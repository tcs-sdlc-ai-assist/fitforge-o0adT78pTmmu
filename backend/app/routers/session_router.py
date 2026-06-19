"""Session router – start, log sets, complete, and list workout sessions."""

from typing import Annotated, List

from fastapi import APIRouter, Depends, status

from app.dependencies import PaginationParams, get_current_user
from app.models.user import User
from app.schemas import SessionCreate, SessionResponse, SetLogCreate
from app.services import SessionService

router = APIRouter(prefix="/sessions", tags=["Sessions"])


@router.post("/", response_model=SessionResponse, status_code=status.HTTP_201_CREATED)
async def start_session(
    data: SessionCreate,
    current_user: Annotated[User, Depends(get_current_user)],
) -> SessionResponse:
    """Start a new workout session."""
    session = await SessionService.start(
        plan_id=data.plan_id,
        user_id=str(current_user.id),
    )
    return SessionResponse.model_validate(session)


@router.get("/", response_model=List[SessionResponse], status_code=status.HTTP_200_OK)
async def list_sessions(
    current_user: Annotated[User, Depends(get_current_user)],
    pagination: Annotated[PaginationParams, Depends()],
) -> List[SessionResponse]:
    """Return the current user's workout sessions."""
    items, _total = await SessionService.list_by_user(
        user_id=str(current_user.id),
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return [SessionResponse.model_validate(s) for s in items]


@router.patch("/{session_id}/log", response_model=SessionResponse, status_code=status.HTTP_200_OK)
async def log_set(
    session_id: str,
    data: SetLogCreate,
    current_user: Annotated[User, Depends(get_current_user)],
) -> SessionResponse:
    """Log a single set to an existing session."""
    session = await SessionService.log_set(
        session_id=session_id,
        set_data=data,
        user_id=str(current_user.id),
    )
    return SessionResponse.model_validate(session)


@router.post("/{session_id}/complete", response_model=SessionResponse, status_code=status.HTTP_200_OK)
async def complete_session(
    session_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> SessionResponse:
    """Mark a session as completed."""
    session = await SessionService.complete(
        session_id=session_id,
        user_id=str(current_user.id),
    )
    return SessionResponse.model_validate(session)
