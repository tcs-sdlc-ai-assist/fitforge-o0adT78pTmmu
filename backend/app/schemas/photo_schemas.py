from typing import List

from pydantic import BaseModel, ConfigDict


class PhotoUploadResponse(BaseModel):
    """Response after uploading a progress photo."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    url: str
    signed_url: str


class PhotoListResponse(BaseModel):
    """Paginated list of progress photos."""

    items: list
    total: int
