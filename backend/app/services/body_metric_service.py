"""Service layer for body-metric operations."""

from datetime import datetime
from typing import Optional

from app.models.body_metric import BodyMetric
from app.repositories.body_metric_repo import BodyMetricRepository
from app.schemas.body_metric_schemas import BodyMetricCreate


class BodyMetricService:
    """Business logic for body-metric tracking."""

    def __init__(self) -> None:
        self._repo = BodyMetricRepository()

    async def log(self, data: BodyMetricCreate, user_id: str) -> BodyMetric:
        """Create a new body-metric snapshot for the given user."""
        payload: dict = {
            "user_id": user_id,
            "date": datetime.fromisoformat(data.date),
            "weight": data.weight,
            "measurements": data.measurements,
        }
        return await self._repo.create(payload)

    async def list(
        self,
        user_id: str,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[BodyMetric], int]:
        """Return paginated body metrics for a user within an optional date range."""
        return await self._repo.list_by_user(
            user_id=user_id,
            start_date=start_date,
            end_date=end_date,
            skip=skip,
            limit=limit,
        )
