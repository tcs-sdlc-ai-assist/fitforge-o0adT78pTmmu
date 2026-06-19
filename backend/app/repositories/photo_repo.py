from datetime import datetime
from typing import Optional

from app.models.progress_photo import ProgressPhoto


class PhotoRepository:
    """Data-access layer for the progress_photos collection."""

    async def create(self, data: dict) -> ProgressPhoto:
        """Insert a new progress photo record."""
        photo = ProgressPhoto(**data)
        await photo.insert()
        return photo

    async def list_by_user(
        self,
        user_id: str,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[ProgressPhoto], int]:
        """Return paginated progress photos for a user within an optional date range."""
        query: dict = {"user_id": user_id}
        if start_date is not None or end_date is not None:
            date_filter: dict = {}
            if start_date is not None:
                date_filter["$gte"] = start_date
            if end_date is not None:
                date_filter["$lte"] = end_date
            query["date"] = date_filter

        total = await ProgressPhoto.find(query).count()
        items = (
            await ProgressPhoto.find(query)
            .sort("-date")
            .skip(skip)
            .limit(limit)
            .to_list()
        )
        return items, total
