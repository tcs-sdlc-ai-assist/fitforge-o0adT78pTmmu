from typing import Annotated, Optional
from fastapi import APIRouter, Depends, File, Form, UploadFile, Query
from app.dependencies import get_current_user, PaginationParams
from app.models.user import User
from app.schemas.photo_schemas import PhotoUploadResponse, PhotoListResponse
from app.services.photo_service import PhotoService

router = APIRouter(prefix="/progressphotos", tags=["Progress Photos"])
_service = PhotoService()

@router.post("/", response_model=PhotoUploadResponse, status_code=201)
async def upload_photo(
    file: UploadFile = File(...),
    date: str = Form(...),
    current_user: Annotated[User, Depends(get_current_user)] = None,
):
    result = await _service.upload(str(current_user.id), date, await file.read())
    return PhotoUploadResponse(id=str(result.id), url=result.url, signed_url=result.signed_url or "")

@router.get("/", response_model=PhotoListResponse)
async def list_photos(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    pagination: Annotated[PaginationParams, Depends()] = None,
    current_user: Annotated[User, Depends(get_current_user)] = None,
):
    items, total = await _service.list(str(current_user.id), start_date, end_date, pagination.skip, pagination.limit)
    return PhotoListResponse(items=[{"id": str(p.id), "user_id": str(p.user_id), "date": str(p.date), "url": p.url, "signed_url": p.signed_url, "created_at": str(p.created_at)} for p in items], total=total)
