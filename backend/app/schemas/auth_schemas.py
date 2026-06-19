from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class LoginRequest(BaseModel):
    """Credentials for user login."""

    email: EmailStr
    password: str


class UserCreate(BaseModel):
    """Payload for registering a new user."""

    email: EmailStr
    password: str
    display_name: str
    role: str = "user"


class UserResponse(BaseModel):
    """Public user representation returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    display_name: str
    role: str
    created_at: datetime


class TokenResponse(BaseModel):
    """JWT token wrapper."""

    access_token: str
    token_type: str = "bearer"
