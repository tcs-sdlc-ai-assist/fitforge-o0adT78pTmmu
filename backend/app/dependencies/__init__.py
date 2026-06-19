"""FitForge shared FastAPI dependencies – public re-exports."""

from app.core.security import get_current_user
from app.dependencies.auth import get_current_coach
from app.dependencies.pagination import PaginationParams
from app.middleware.consent_middleware import verify_coach_client_consent

__all__ = [
    "get_current_user",
    "get_current_coach",
    "PaginationParams",
    "verify_coach_client_consent",
]
