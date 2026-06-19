"""FitForge API – application entry point."""

from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import get_settings
from app.core.database import init_db, close_db
from app.exceptions import AppException
from app.routers import (
    auth_router,
    body_metric_router,
    coach_router,
    dashboard_router,
    data_router,
    exercise_router,
    food_router,
    goal_router,
    health_router,
    meal_router,
    photo_router,
    plan_router,
    reminder_router,
    session_router,
    streak_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Manage application startup and shutdown."""
    await init_db()
    yield
    await close_db()


app = FastAPI(
    title="FitForge API",
    version="1.0.0",
    description="FitForge fitness tracking platform API",
    lifespan=lifespan,
)

settings = get_settings()

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(AppException)
async def app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
    """Convert any ``AppException`` subclass into a JSON error response."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
    )


API_PREFIX = "/api/v1"

_routers = [
    auth_router,
    body_metric_router,
    coach_router,
    dashboard_router,
    data_router,
    exercise_router,
    food_router,
    goal_router,
    health_router,
    meal_router,
    photo_router,
    plan_router,
    reminder_router,
    session_router,
    streak_router,
]

for router in _routers:
    app.include_router(router, prefix=API_PREFIX)
