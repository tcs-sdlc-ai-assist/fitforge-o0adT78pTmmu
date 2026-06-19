from typing import List, Optional

from pydantic import BaseModel


class ChartDataPoint(BaseModel):
    """Single data point for a dashboard chart."""

    date: str
    value: float
    label: Optional[str] = None


class ChartDataResponse(BaseModel):
    """Chart data returned by the dashboard API."""

    chart_type: str
    data: List[ChartDataPoint]
    period: str
