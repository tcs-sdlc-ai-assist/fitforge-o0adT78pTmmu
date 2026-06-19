from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class BodyMetricCreate(BaseModel):
    """Payload for recording a body measurement."""

    date: str
    weight: Optional[float] = None
    measurements: dict = {}


class BodyMetricResponse(BaseModel):
    """Body metric snapshot returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    date: str
    weight: Optional[float] = None
    measurements: dict
    created_at: datetime
