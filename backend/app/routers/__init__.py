"""FitForge API routers – public re-exports for easy inclusion in main.py."""

from app.routers.auth_router import router as auth_router
from app.routers.body_metric_router import router as body_metric_router
from app.routers.coach_router import router as coach_router
from app.routers.dashboard_router import router as dashboard_router
from app.routers.data_router import router as data_router
from app.routers.exercise_router import router as exercise_router
from app.routers.food_router import router as food_router
from app.routers.goal_router import router as goal_router
from app.routers.health_router import router as health_router
from app.routers.meal_router import router as meal_router
from app.routers.photo_router import router as photo_router
from app.routers.plan_router import router as plan_router
from app.routers.reminder_router import router as reminder_router
from app.routers.session_router import router as session_router
from app.routers.streak_router import router as streak_router

__all__ = [
    "auth_router",
    "body_metric_router",
    "coach_router",
    "dashboard_router",
    "data_router",
    "exercise_router",
    "food_router",
    "goal_router",
    "health_router",
    "meal_router",
    "photo_router",
    "plan_router",
    "reminder_router",
    "session_router",
    "streak_router",
]
