"""Meal router – log meals and retrieve daily nutrition data."""

from datetime import datetime
from typing import Annotated, List

from fastapi import APIRouter, Depends, Query, status

from app.dependencies import get_current_user
from app.models.user import User
from app.schemas import MacroTotalsResponse, MealCreate, MealResponse
from app.services import MealService

router = APIRouter(prefix="/meals", tags=["Meals"])

_meal_svc = MealService()


@router.post("/", response_model=MealResponse, status_code=status.HTTP_201_CREATED)
async def log_meal(
    data: MealCreate,
    current_user: Annotated[User, Depends(get_current_user)],
) -> MealResponse:
    """Log a new meal for the current user."""
    meal = await _meal_svc.log_meal(data=data, user_id=str(current_user.id))
    return MealResponse.model_validate(meal)


@router.get("/", response_model=List[MealResponse], status_code=status.HTTP_200_OK)
async def get_meals(
    current_user: Annotated[User, Depends(get_current_user)],
    date: str = Query(..., description="Date in ISO format (YYYY-MM-DD)"),
) -> List[MealResponse]:
    """Return all meals for the current user on a given date."""
    parsed_date = datetime.fromisoformat(date)
    meals = await _meal_svc.get_meals(user_id=str(current_user.id), date=parsed_date)
    return [MealResponse.model_validate(m) for m in meals]


@router.get("/macros", response_model=MacroTotalsResponse, status_code=status.HTTP_200_OK)
async def get_daily_macros(
    current_user: Annotated[User, Depends(get_current_user)],
    date: str = Query(..., description="Date in ISO format (YYYY-MM-DD)"),
) -> MacroTotalsResponse:
    """Return aggregated macro totals for the current user on a given date."""
    parsed_date = datetime.fromisoformat(date)
    result = await _meal_svc.get_daily_macros(user_id=str(current_user.id), date=parsed_date)
    return MacroTotalsResponse(date=date, totals=result)
