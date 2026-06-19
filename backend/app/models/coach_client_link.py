from datetime import datetime
from typing import Annotated, Optional

from beanie import Document, Indexed
from pydantic import Field


class CoachClientLink(Document):
    """Relationship between a coach and a client."""

    coach_id: Annotated[str, Indexed()]
    client_id: Annotated[str, Indexed()]
    status: Annotated[str, Indexed()] = "pending"  # 'pending' | 'active' | 'revoked'
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    revoked_at: Optional[datetime] = None

    class Settings:
        name = "coach_client_links"
