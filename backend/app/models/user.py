from datetime import datetime
from enum import Enum
from typing import Annotated

from beanie import Document, Indexed
from pydantic import EmailStr, Field


class UserRole(str, Enum):
    user = "user"
    coach = "coach"
    admin = "admin"


class User(Document):
    """Registered user account."""

    email: Annotated[str, Indexed(unique=True)]
    hashed_password: str
    role: Annotated[str, Indexed()] = UserRole.user.value
    display_name: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "users"
