from datetime import datetime
from typing import Optional

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import DuplicateException, NotFoundException
from app.models.coach_client_link import CoachClientLink
from app.models.user import User


class CoachClientLinkRepository:
    """Data-access layer for the coach_client_links collection."""

    async def create(self, coach_id: str, client_id: str) -> CoachClientLink:
        """Create a new pending coach-client link."""
        existing = await self.find_active_link(coach_id, client_id)
        if existing is not None:
            raise DuplicateException(detail="Active link already exists between coach and client")
        link = CoachClientLink(
            coach_id=coach_id,
            client_id=client_id,
            status="pending",
        )
        try:
            await link.insert()
        except DuplicateKeyError:
            raise DuplicateException(detail="Coach-client link already exists")
        return link

    async def accept(self, link_id: str) -> CoachClientLink:
        """Accept a pending link."""
        link = await self.get_by_id(link_id)
        await link.update(
            {"$set": {"status": "active", "updated_at": datetime.utcnow()}}
        )
        return await self.get_by_id(link_id)

    async def revoke(self, link_id: str) -> CoachClientLink:
        """Revoke an active or pending link."""
        link = await self.get_by_id(link_id)
        now = datetime.utcnow()
        await link.update(
            {"$set": {"status": "revoked", "updated_at": now, "revoked_at": now}}
        )
        return await self.get_by_id(link_id)

    async def get_by_id(self, link_id: str) -> CoachClientLink:
        """Fetch a single link by id."""
        link = await CoachClientLink.get(PydanticObjectId(link_id))
        if link is None:
            raise NotFoundException(detail=f"Coach-client link {link_id} not found")
        return link

    async def find_active_link(
        self,
        coach_id: str,
        client_id: str,
    ) -> Optional[CoachClientLink]:
        """Find an active or pending link between a coach and client."""
        return await CoachClientLink.find_one(
            {
                "coach_id": coach_id,
                "client_id": client_id,
                "status": {"$in": ["pending", "active"]},
            }
        )

    async def list_by_coach(
        self,
        coach_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[CoachClientLink], int]:
        """Return paginated links for a coach."""
        query = {"coach_id": coach_id, "status": {"$ne": "revoked"}}
        total = await CoachClientLink.find(query).count()
        items = await CoachClientLink.find(query).skip(skip).limit(limit).to_list()
        return items, total

    async def list_by_client(self, client_id: str) -> list[CoachClientLink]:
        """Return all non-revoked links for a client."""
        return await CoachClientLink.find(
            {"client_id": client_id, "status": {"$ne": "revoked"}}
        ).to_list()

    async def find_by_client_email(
        self,
        coach_id: str,
        client_email: str,
    ) -> Optional[CoachClientLink]:
        """Look up a user by email, then find an active link with the coach."""
        user = await User.find_one({"email": client_email})
        if user is None:
            return None
        return await self.find_active_link(coach_id, str(user.id))
