"""Service layer for dashboard chart-data aggregation."""

from collections import defaultdict
from datetime import datetime, timedelta
from typing import Any

from app.exceptions import ValidationException
from app.models.body_metric import BodyMetric
from app.models.meal import Meal
from app.models.session import Session
from app.schemas.dashboard_schemas import ChartDataPoint

_PERIOD_DAYS: dict[str, int] = {
    "1w": 7,
    "1m": 30,
    "3m": 90,
    "6m": 180,
    "1y": 365,
}


class DashboardService:
    """Aggregates chart data for the dashboard."""

    async def get_chart_data(
        self,
        user_id: str,
        chart_type: str,
        period: str,
    ) -> dict[str, Any]:
        """Return chart data for the requested *chart_type* and *period*.

        Supported chart types: ``strength``, ``volume``, ``weight``, ``macros``.
        Supported periods: ``1w``, ``1m``, ``3m``, ``6m``, ``1y``.
        """
        days = _PERIOD_DAYS.get(period)
        if days is None:
            raise ValidationException(
                detail=f"Invalid period '{period}'. Choose from: {', '.join(_PERIOD_DAYS)}"
            )

        if chart_type not in ("strength", "volume", "weight", "macros"):
            raise ValidationException(
                detail=f"Invalid chart_type '{chart_type}'. Choose from: strength, volume, weight, macros"
            )

        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)

        if chart_type == "strength":
            data_points = await self._strength_data(user_id, start_date, end_date)
        elif chart_type == "volume":
            data_points = await self._volume_data(user_id, start_date, end_date)
        elif chart_type == "weight":
            data_points = await self._weight_data(user_id, start_date, end_date)
        else:
            data_points = await self._macros_data(user_id, start_date, end_date)

        return {
            "chart_type": chart_type,
            "data": [point.model_dump() for point in data_points],
            "period": period,
        }

    # ------------------------------------------------------------------
    # Private helpers
    # ------------------------------------------------------------------

    async def _strength_data(
        self,
        user_id: str,
        start_date: datetime,
        end_date: datetime,
    ) -> list[ChartDataPoint]:
        """Max estimated 1RM per date from completed sessions."""
        sessions = await Session.find(
            {
                "user_id": user_id,
                "date": {"$gte": start_date, "$lte": end_date},
                "completed": True,
            },
        ).sort("date").to_list()

        best_per_date: dict[str, float] = {}
        for s in sessions:
            date_key = s.date.strftime("%Y-%m-%d")
            current = best_per_date.get(date_key, 0.0)
            if s.estimated_1rm > current:
                best_per_date[date_key] = s.estimated_1rm

        return [
            ChartDataPoint(date=d, value=v, label="Est. 1RM")
            for d, v in sorted(best_per_date.items())
        ]

    async def _volume_data(
        self,
        user_id: str,
        start_date: datetime,
        end_date: datetime,
    ) -> list[ChartDataPoint]:
        """Total training volume per date from completed sessions."""
        sessions = await Session.find(
            {
                "user_id": user_id,
                "date": {"$gte": start_date, "$lte": end_date},
                "completed": True,
            },
        ).sort("date").to_list()

        volume_per_date: dict[str, float] = defaultdict(float)
        for s in sessions:
            date_key = s.date.strftime("%Y-%m-%d")
            volume_per_date[date_key] += s.total_volume

        return [
            ChartDataPoint(date=d, value=round(v, 2), label="Volume")
            for d, v in sorted(volume_per_date.items())
        ]

    async def _weight_data(
        self,
        user_id: str,
        start_date: datetime,
        end_date: datetime,
    ) -> list[ChartDataPoint]:
        """Body weight per date from body-metric snapshots."""
        metrics = await BodyMetric.find(
            {
                "user_id": user_id,
                "date": {"$gte": start_date, "$lte": end_date},
                "weight": {"$ne": None},
            },
        ).sort("date").to_list()

        weight_per_date: dict[str, float] = {}
        for m in metrics:
            date_key = m.date.strftime("%Y-%m-%d")
            # Keep the latest reading for each date
            weight_per_date[date_key] = m.weight  # type: ignore[assignment]

        return [
            ChartDataPoint(date=d, value=v, label="Weight")
            for d, v in sorted(weight_per_date.items())
        ]

    async def _macros_data(
        self,
        user_id: str,
        start_date: datetime,
        end_date: datetime,
    ) -> list[ChartDataPoint]:
        """Daily calorie totals from meal macro_totals."""
        meals = await Meal.find(
            {
                "user_id": user_id,
                "date": {"$gte": start_date, "$lte": end_date},
            },
        ).sort("date").to_list()

        calories_per_date: dict[str, float] = defaultdict(float)
        for meal in meals:
            date_key = meal.date.strftime("%Y-%m-%d")
            calories_per_date[date_key] += meal.macro_totals.calories

        return [
            ChartDataPoint(date=d, value=round(v, 2), label="Calories")
            for d, v in sorted(calories_per_date.items())
        ]
