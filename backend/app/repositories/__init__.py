"""FitForge repository layer – public re-exports."""

from app.repositories.exercise_repo import ExerciseRepository
from app.repositories.plan_repo import PlanRepository
from app.repositories.session_repo import SessionRepository
from app.repositories.coach_link_repo import CoachClientLinkRepository
from app.repositories.plan_assignment_repo import PlanAssignmentRepository
from app.repositories.audit_log_repo import AuditLogRepository
from app.repositories.food_repo import FoodRepository
from app.repositories.meal_repo import MealRepository
from app.repositories.body_metric_repo import BodyMetricRepository
from app.repositories.photo_repo import PhotoRepository
from app.repositories.goal_repo import GoalRepository
from app.repositories.streak_repo import StreakRepository

__all__ = [
    "ExerciseRepository",
    "PlanRepository",
    "SessionRepository",
    "CoachClientLinkRepository",
    "PlanAssignmentRepository",
    "AuditLogRepository",
    "FoodRepository",
    "MealRepository",
    "BodyMetricRepository",
    "PhotoRepository",
    "GoalRepository",
    "StreakRepository",
]
