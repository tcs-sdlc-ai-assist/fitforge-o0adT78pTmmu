from datetime import datetime
from typing import Annotated

from beanie import Document, Indexed
from pydantic import Field


class PlanAssignment(Document):
    """Record of a coach assigning a plan to a client."""

    coach_id: Annotated[str, Indexed()]
    client_id: Annotated[str, Indexed()]
    plan_id: Annotated[str, Indexed()]
    assigned_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "plan_assignments"
