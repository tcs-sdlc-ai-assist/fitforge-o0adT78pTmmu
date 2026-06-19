"""Service layer for progress-photo operations."""

from datetime import datetime
from typing import Optional
from uuid import uuid4

from app.adapters.storage_adapter import StorageAdapter
from app.models.progress_photo import ProgressPhoto
from app.repositories.photo_repo import PhotoRepository


class PhotoService:
    """Business logic for progress-photo uploads and retrieval."""

    def __init__(self) -> None:
        self._repo = PhotoRepository()
        self._storage = StorageAdapter()

    async def upload(
        self,
        user_id: str,
        date: str,
        file_data: bytes,
    ) -> ProgressPhoto:
        """Store a progress photo and persist its metadata.

        1. Upload the raw bytes via StorageAdapter.
        2. Obtain a signed URL for the stored resource.
        3. Create a ProgressPhoto document with both URLs.
        """
        filename = f"{user_id}/{uuid4().hex}.jpg"
        url = await self._storage.upload(file_data, filename)
        signed_url = await self._storage.get_signed_url(url)

        payload: dict = {
            "user_id": user_id,
            "date": datetime.fromisoformat(date),
            "url": url,
            "signed_url": signed_url,
        }
        return await self._repo.create(payload)

    async def list(
        self,
        user_id: str,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[ProgressPhoto], int]:
        """Return paginated progress photos for a user within an optional date range."""
        return await self._repo.list_by_user(
            user_id=user_id,
            start_date=start_date,
            end_date=end_date,
            skip=skip,
            limit=limit,
        )
