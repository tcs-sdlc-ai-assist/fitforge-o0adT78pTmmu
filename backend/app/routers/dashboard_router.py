from typing import Annotated
from fastapi import APIRouter, Depends, Query
from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.dashboard_schemas import ChartDataResponse
from app.services.dashboard_service import DashboardService

router = APIRouter(prefix="/progress", tags=["Progress"])
_service = DashboardService()

@router.get("/charts", response_model=ChartDataResponse)
async def get_chart_data(
    chart_type: str = Query(..., description="Chart type: strength, volume, weight, macros"),
    period: str = Query("1m", description="Time range: 1w, 1m, 3m, 6m, 1y"),
    current_user: Annotated[User, Depends(get_current_user)] = None,
):
    result = await _service.get_chart_data(str(current_user.id), chart_type, period)
    return ChartDataResponse(**result)
