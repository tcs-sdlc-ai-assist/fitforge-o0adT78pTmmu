"""FitForge Pydantic v2 request/response schemas – public re-exports."""

from app.schemas.auth_schemas import (
    LoginRequest,
    UserCreate,
    UserResponse,
    TokenResponse,
)
from app.schemas.exercise_schemas import (
    ExerciseCreate,
    ExerciseResponse,
    ExerciseListResponse,
)
from app.schemas.plan_schemas import (
    PlanExerciseSchema,
    PlanDaySchema,
    PlanCreate,
    PlanResponse,
)
from app.schemas.session_schemas import (
    SetLogCreate,
    SessionCreate,
    SessionResponse,
)
from app.schemas.streak_schemas import StreakResponse
from app.schemas.reminder_schemas import ReminderCreate, ReminderResponse
from app.schemas.coach_schemas import (
    LinkRequest,
    LinkAcceptRequest,
    PlanAssignRequest,
    ClientResponse,
    ClientListResponse,
    AdherenceResponse,
)
from app.schemas.food_schemas import (
    MacroInfoSchema,
    CustomFoodCreate,
    FoodResponse,
    FoodSearchResponse,
)
from app.schemas.meal_schemas import (
    MealFoodCreate,
    MealCreate,
    MealFoodResponse,
    MealResponse,
    MacroTotalsResponse,
)
from app.schemas.body_metric_schemas import BodyMetricCreate, BodyMetricResponse
from app.schemas.photo_schemas import PhotoUploadResponse, PhotoListResponse
from app.schemas.goal_schemas import (
    MacroTargetsSchema,
    GoalCreate,
    GoalResponse,
)
from app.schemas.dashboard_schemas import ChartDataPoint, ChartDataResponse

__all__ = [
    # auth
    "LoginRequest",
    "UserCreate",
    "UserResponse",
    "TokenResponse",
    # exercise
    "ExerciseCreate",
    "ExerciseResponse",
    "ExerciseListResponse",
    # plan
    "PlanExerciseSchema",
    "PlanDaySchema",
    "PlanCreate",
    "PlanResponse",
    # session
    "SetLogCreate",
    "SessionCreate",
    "SessionResponse",
    # streak
    "StreakResponse",
    # reminder
    "ReminderCreate",
    "ReminderResponse",
    # coach
    "LinkRequest",
    "LinkAcceptRequest",
    "PlanAssignRequest",
    "ClientResponse",
    "ClientListResponse",
    "AdherenceResponse",
    # food
    "MacroInfoSchema",
    "CustomFoodCreate",
    "FoodResponse",
    "FoodSearchResponse",
    # meal
    "MealFoodCreate",
    "MealCreate",
    "MealFoodResponse",
    "MealResponse",
    "MacroTotalsResponse",
    # body metric
    "BodyMetricCreate",
    "BodyMetricResponse",
    # photo
    "PhotoUploadResponse",
    "PhotoListResponse",
    # goal
    "MacroTargetsSchema",
    "GoalCreate",
    "GoalResponse",
    # dashboard
    "ChartDataPoint",
    "ChartDataResponse",
]
