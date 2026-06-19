"""Health-check router – lightweight liveness probe."""

from fastapi import APIRouter

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("/", response_model=dict, status_code=200)
async def health_check() -> dict:
    """Return service health status."""
    return {"status": "healthy", "version": "1.0.0"}
