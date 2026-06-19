"""Food router – search and custom food creation."""

from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.dependencies import get_current_user
from app.models.user import User
from app.schemas import CustomFoodCreate, FoodResponse, FoodSearchResponse
from app.services import FoodService

router = APIRouter(prefix="/foods", tags=["Foods"])

_food_svc = FoodService()


@router.get("/search", response_model=FoodSearchResponse, status_code=status.HTTP_200_OK)
async def search_foods(
    q: str = Query(..., description="Search query string"),
    current_user: Annotated[User, Depends(get_current_user)] = None,
) -> FoodSearchResponse:
    """Search for food items by name."""
    items, total = await _food_svc.search(query=q)
    return FoodSearchResponse(
        items=[FoodResponse.model_validate(f) for f in items],
        total=total,
    )


@router.post("/custom", response_model=FoodResponse, status_code=status.HTTP_201_CREATED)
async def create_custom_food(
    data: CustomFoodCreate,
    current_user: Annotated[User, Depends(get_current_user)],
) -> FoodResponse:
    """Create a custom food item owned by the current user."""
    food = await _food_svc.create_custom(data=data, owner_id=str(current_user.id))
    return FoodResponse.model_validate(food)
