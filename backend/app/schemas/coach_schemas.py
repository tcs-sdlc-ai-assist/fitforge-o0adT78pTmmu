from typing import List

from pydantic import BaseModel, ConfigDict


class LinkRequest(BaseModel):
    """Payload for a coach to invite a client by email."""

    client_email: str


class LinkAcceptRequest(BaseModel):
    """Payload for a client to accept a coach link."""

    link_id: str


class PlanAssignRequest(BaseModel):
    """Payload for a coach to assign a plan to a client."""

    client_id: str
    plan_id: str


class ClientResponse(BaseModel):
    """Client summary returned to a coach."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    display_name: str
    link_status: str


class ClientListResponse(BaseModel):
    """List of clients for a coach."""

    clients: List[ClientResponse]


class AdherenceResponse(BaseModel):
    """Client adherence statistics."""

    client_id: str
    total_assigned: int
    total_completed: int
    adherence_percentage: float
