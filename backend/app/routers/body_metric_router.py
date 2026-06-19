"""Body metric router – log and list body measurements."""

from datetime import datetime
from typing import Annotated, List, Optional

from fastapi import APIRouter, Depends, Query, status

from app.dependencies import PaginationParams, get_current_user
from app.models.user import User
from app.schemas import BodyMetricCreate, BodyMetricResponse
from app.services import BodyMetricService

router = APIRouter(prefix="/bodymetrics", tags=["Body Metrics"])

_body_metric_svc = BodyMetricService()


@router.post("/", response_model=BodyMetricResponse, status_code=status.HTTP_201_CREATED)
async def log_metric(
    data: BodyMetricCreate,
    current_user: Annotated[User, Depends(get_current_user)],
) -> BodyMetricResponse:
    """Log a new body metric snapshot for the current user."""
    metric = await _body_metric_svc.log(data=data, user_id=str(current_user.id))
    return BodyMetricResponse.model_validate(metric)


@router.get("/", response_model=List[BodyMetricResponse], status_code=status.HTTP_200_OK)
async def list_metrics(
    current_user: Annotated[User, Depends(get_current_user)],
    pagination: Annotated[PaginationParams, Depends()],
    start_date: Optional[str] = Query(None, description="Start date filter (ISO format)"),
    end_date: Optional[str] = Query(None, description="End date filter (ISO format)"),
) -> List[BodyMetricResponse]:
    """Return paginated body metrics for the current user within an optional date range."""
    parsed_start = datetime.fromisoformat(start_date) if start_date else None
    parsed_end = datetime.fromisoformat(end_date) if end_date else None

    items, _total = await _body_metric_svc.list(
        user_id=str(current_user.id),
        start_date=parsed_start,
        end_date=parsed_end,
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return [BodyMetricResponse.model_validate(m) for m in items]
