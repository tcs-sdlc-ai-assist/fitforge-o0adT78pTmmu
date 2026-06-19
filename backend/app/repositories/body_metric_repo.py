from datetime import datetime
from typing import Optional

from app.models.body_metric import BodyMetric


class BodyMetricRepository:
    """Data-access layer for the body_metrics collection."""

    async def create(self, data: dict) -> BodyMetric:
        """Insert a new body metric snapshot."""
        metric = BodyMetric(**data)
        await metric.insert()
        return metric

    async def list_by_user(
        self,
        user_id: str,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[BodyMetric], int]:
        """Return paginated body metrics for a user within an optional date range."""
        query: dict = {"user_id": user_id}
        if start_date is not None or end_date is not None:
            date_filter: dict = {}
            if start_date is not None:
                date_filter["$gte"] = start_date
            if end_date is not None:
                date_filter["$lte"] = end_date
            query["date"] = date_filter

        total = await BodyMetric.find(query).count()
        items = (
            await BodyMetric.find(query)
            .sort("-date")
            .skip(skip)
            .limit(limit)
            .to_list()
        )
        return items, total
