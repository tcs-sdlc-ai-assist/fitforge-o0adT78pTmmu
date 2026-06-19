from datetime import datetime
from typing import Annotated, Optional

from beanie import Document, Indexed
from pymongo import IndexModel
from pydantic import Field


class Exercise(Document):
    """Exercise catalogue entry (global or user-owned)."""

    name: str
    muscle_group: Annotated[str, Indexed()]
    equipment: str = ""
    owner_id: Annotated[Optional[str], Indexed()] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "exercises"
        indexes = [
            IndexModel(
                [("name", 1), ("owner_id", 1)],
                unique=True,
            ),
        ]
