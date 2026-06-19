import json
from typing import Annotated
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from app.dependencies import get_current_user
from app.models.user import User
from app.models import (
    Exercise, WorkoutPlan, Session, Meal, BodyMetric,
    ProgressPhoto, Goal, Streak, Reminder,
)

router = APIRouter(prefix="/data", tags=["Data"])

@router.get("/export")
async def export_data(
    current_user: Annotated[User, Depends(get_current_user)] = None,
):
    user_id = current_user.id
    data = {
        "user": current_user.model_dump(mode="json", exclude={"hashed_password"}),
        "exercises": [e.model_dump(mode="json") for e in await Exercise.find(Exercise.owner_id == str(user_id)).to_list()],
        "plans": [p.model_dump(mode="json") for p in await WorkoutPlan.find(WorkoutPlan.owner_id == str(user_id)).to_list()],
        "sessions": [s.model_dump(mode="json") for s in await Session.find(Session.user_id == str(user_id)).to_list()],
        "meals": [m.model_dump(mode="json") for m in await Meal.find(Meal.user_id == str(user_id)).to_list()],
        "body_metrics": [b.model_dump(mode="json") for b in await BodyMetric.find(BodyMetric.user_id == str(user_id)).to_list()],
        "photos": [p.model_dump(mode="json") for p in await ProgressPhoto.find(ProgressPhoto.user_id == str(user_id)).to_list()],
        "goals": [g.model_dump(mode="json") for g in await Goal.find(Goal.user_id == str(user_id)).to_list()],
        "streaks": [s.model_dump(mode="json") for s in await Streak.find(Streak.user_id == str(user_id)).to_list()],
        "reminders": [r.model_dump(mode="json") for r in await Reminder.find(Reminder.user_id == str(user_id)).to_list()],
    }
    content = json.dumps(data, default=str, indent=2)
    return StreamingResponse(
        iter([content]),
        media_type="application/json",
        headers={"Content-Disposition": f"attachment; filename=fitforge_export_{user_id}.json"},
    )

@router.delete("/", status_code=204)
async def delete_data(
    current_user: Annotated[User, Depends(get_current_user)] = None,
):
    user_id = current_user.id
    uid = str(user_id)
    await Exercise.find(Exercise.owner_id == uid).delete()
    await WorkoutPlan.find(WorkoutPlan.owner_id == uid).delete()
    await Session.find(Session.user_id == uid).delete()
    await Meal.find(Meal.user_id == uid).delete()
    await BodyMetric.find(BodyMetric.user_id == uid).delete()
    await ProgressPhoto.find(ProgressPhoto.user_id == uid).delete()
    await Goal.find(Goal.user_id == uid).delete()
    await Streak.find(Streak.user_id == uid).delete()
    await Reminder.find(Reminder.user_id == uid).delete()
    await current_user.delete()
