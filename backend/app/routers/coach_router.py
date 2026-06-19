"""Coach router – link management, plan assignment, and client oversight."""

from typing import Annotated, List

from fastapi import APIRouter, Depends, Response, status

from app.dependencies import PaginationParams, get_current_coach, get_current_user
from app.models.user import User
from app.schemas import (
    AdherenceResponse,
    ClientListResponse,
    ClientResponse,
    LinkAcceptRequest,
    LinkRequest,
    PlanAssignRequest,
)
from app.services import AdherenceService, CoachLinkService, PlanAssignmentService

router = APIRouter(prefix="/coach", tags=["Coach"])

_coach_link_svc = CoachLinkService()
_plan_assign_svc = PlanAssignmentService()
_adherence_svc = AdherenceService()


@router.post("/link", status_code=status.HTTP_201_CREATED)
async def initiate_link(
    data: LinkRequest,
    coach: Annotated[User, Depends(get_current_coach)],
) -> dict:
    """Initiate a coach-client link by inviting a client via email."""
    link = await _coach_link_svc.initiate(
        coach_id=str(coach.id),
        client_email=data.client_email,
    )
    return {"id": str(link.id), "status": link.status}


@router.post("/link/accept", status_code=status.HTTP_200_OK)
async def accept_link(
    data: LinkAcceptRequest,
    current_user: Annotated[User, Depends(get_current_user)],
) -> dict:
    """Accept a pending coach-client link."""
    link = await _coach_link_svc.accept(
        link_id=data.link_id,
        client_id=str(current_user.id),
    )
    return {"id": str(link.id), "status": link.status}


@router.delete("/link/{link_id}", status_code=status.HTTP_204_NO_CONTENT)
async def revoke_link(
    link_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> Response:
    """Revoke an existing coach-client link."""
    await _coach_link_svc.revoke(
        link_id=link_id,
        user_id=str(current_user.id),
    )
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/assign-plan", status_code=status.HTTP_201_CREATED)
async def assign_plan(
    data: PlanAssignRequest,
    coach: Annotated[User, Depends(get_current_coach)],
) -> dict:
    """Assign a workout plan to a client."""
    assignment = await _plan_assign_svc.assign(
        coach_id=str(coach.id),
        client_id=data.client_id,
        plan_id=data.plan_id,
    )
    return {"id": str(assignment.id), "status": "assigned"}


@router.get("/clients", response_model=ClientListResponse, status_code=status.HTTP_200_OK)
async def list_clients(
    coach: Annotated[User, Depends(get_current_coach)],
    pagination: Annotated[PaginationParams, Depends()],
) -> ClientListResponse:
    """Return a paginated list of the coach's linked clients."""
    links, _total = await _coach_link_svc.list_clients(
        coach_id=str(coach.id),
        skip=pagination.skip,
        limit=pagination.limit,
    )
    clients: List[ClientResponse] = [
        ClientResponse(
            id=str(link.client_id),
            email=getattr(link, "client_email", ""),
            display_name=getattr(link, "client_display_name", ""),
            link_status=link.status,
        )
        for link in links
    ]
    return ClientListResponse(clients=clients)


@router.get(
    "/clients/{client_id}/adherence",
    response_model=AdherenceResponse,
    status_code=status.HTTP_200_OK,
)
async def get_client_adherence(
    client_id: str,
    coach: Annotated[User, Depends(get_current_coach)],
) -> AdherenceResponse:
    """Return adherence statistics for a specific client."""
    result = await _adherence_svc.calculate(
        client_id=client_id,
        coach_id=str(coach.id),
    )
    return AdherenceResponse(**result)
