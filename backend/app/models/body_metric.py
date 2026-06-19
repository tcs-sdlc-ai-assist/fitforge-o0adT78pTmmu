from datetime import datetime
from typing import Annotated, Optional

from beanie import Document, Indexed
from pydantic import Field


class BodyMetric(Document):
    """Body measurement snapshot for a user."""

    user_id: Annotated[str, Indexed()]
    date: Annotated[datetime, Indexed()]
    weight: Optional[float] = None
    measurements: dict = {}  # waist, hips, chest, etc.
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "body_metrics"
