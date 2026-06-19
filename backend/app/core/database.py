import logging
from typing import Optional

from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.core.config import get_settings

logger = logging.getLogger(__name__)

_client: Optional[AsyncIOMotorClient] = None


def get_client() -> AsyncIOMotorClient:
    """Return the current Motor client. Raises if init_db() has not been called."""
    if _client is None:
        raise RuntimeError("Database client is not initialised. Call init_db() first.")
    return _client


def get_database() -> AsyncIOMotorDatabase:
    """Return the default database derived from the MONGODB_URI."""
    return get_client().get_default_database()


async def init_db() -> None:
    """Create the Motor client and initialise Beanie with all document models.

    Document model classes are imported here (not at module level) to avoid
    circular imports — the models are created by a separate task (T03) and may
    not exist yet when this module is first loaded during scaffolding.
    """
    global _client

    settings = get_settings()

    if not settings.MONGODB_URI:
        raise RuntimeError("MONGODB_URI is not set. Cannot connect to MongoDB.")

    _client = AsyncIOMotorClient(settings.MONGODB_URI)
    database = _client.get_default_database()

    logger.info("Connecting to MongoDB at %s", settings.MONGODB_URI.split("@")[-1])

    # ------------------------------------------------------------------
    # Import document models lazily so this file has no hard dependency
    # on the models package at import time.  When the models are created
    # (T03), they will be importable here.
    # ------------------------------------------------------------------
    from app.models.user import User  # noqa: E402
    from app.models.exercise import Exercise  # noqa: E402
    from app.models.workout_plan import WorkoutPlan  # noqa: E402
    from app.models.session import Session  # noqa: E402
    from app.models.food import Food  # noqa: E402
    from app.models.meal import Meal  # noqa: E402
    from app.models.body_metric import BodyMetric  # noqa: E402
    from app.models.progress_photo import ProgressPhoto  # noqa: E402
    from app.models.goal import Goal  # noqa: E402
    from app.models.coach_client_link import CoachClientLink  # noqa: E402
    from app.models.plan_assignment import PlanAssignment  # noqa: E402
    from app.models.audit_log import AuditLog  # noqa: E402
    from app.models.streak import Streak  # noqa: E402
    from app.models.reminder import Reminder  # noqa: E402

    await init_beanie(
        database=database,
        document_models=[
            User,
            Exercise,
            WorkoutPlan,
            Session,
            Food,
            Meal,
            BodyMetric,
            ProgressPhoto,
            Goal,
            CoachClientLink,
            PlanAssignment,
            AuditLog,
            Streak,
            Reminder,
        ],
    )

    logger.info("Beanie ODM initialised with %d document models.", 14)


async def close_db() -> None:
    """Close the Motor client and release the connection pool."""
    global _client

    if _client is not None:
        _client.close()
        _client = None
        logger.info("MongoDB connection closed.")
