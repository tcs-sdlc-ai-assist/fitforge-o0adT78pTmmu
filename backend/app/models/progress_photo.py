from datetime import datetime
from typing import Annotated, Optional

from beanie import Document, Indexed
from pydantic import Field


class ProgressPhoto(Document):
    """User-uploaded progress photo reference."""

    user_id: Annotated[str, Indexed()]
    date: Annotated[datetime, Indexed()]
    url: str
    signed_url: Optional[str] = None
    expires_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "progress_photos"
