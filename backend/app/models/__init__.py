"""FitForge Beanie document models – public re-exports."""

from app.models.user import User, UserRole
from app.models.exercise import Exercise
from app.models.workout_plan import WorkoutPlan, PlanDay, PlanExercise
from app.models.session import Session, SetLog
from app.models.streak import Streak
from app.models.reminder import Reminder
from app.models.coach_client_link import CoachClientLink
from app.models.plan_assignment import PlanAssignment
from app.models.audit_log import AuditLog
from app.models.food import Food, MacroInfo
from app.models.meal import Meal, MealFood
from app.models.body_metric import BodyMetric
from app.models.progress_photo import ProgressPhoto
from app.models.goal import Goal, MacroTargets

__all__ = [
    "User",
    "UserRole",
    "Exercise",
    "WorkoutPlan",
    "PlanDay",
    "PlanExercise",
    "Session",
    "SetLog",
    "Streak",
    "Reminder",
    "CoachClientLink",
    "PlanAssignment",
    "AuditLog",
    "Food",
    "MacroInfo",
    "Meal",
    "MealFood",
    "BodyMetric",
    "ProgressPhoto",
    "Goal",
    "MacroTargets",
]
