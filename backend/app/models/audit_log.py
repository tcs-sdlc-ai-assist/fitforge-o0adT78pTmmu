from datetime import datetime
from typing import Annotated

from beanie import Document, Indexed
from pydantic import Field


class AuditLog(Document):
    """Immutable audit trail entry."""

    actor_id: Annotated[str, Indexed()]
    action: str
    target_id: Annotated[str, Indexed()]
    timestamp: Annotated[datetime, Indexed()] = Field(default_factory=datetime.utcnow)
    details: dict = {}

    class Settings:
        name = "audit_logs"
