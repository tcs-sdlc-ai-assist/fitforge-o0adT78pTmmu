"""Service layer for coach-client link management."""

from app.exceptions import ForbiddenException, NotFoundException
from app.models.coach_client_link import CoachClientLink
from app.models.user import User
from app.repositories.coach_link_repo import CoachClientLinkRepository


class CoachLinkService:
    """Business logic for creating, accepting, and revoking coach-client links."""

    def __init__(self) -> None:
        self._repo = CoachClientLinkRepository()

    async def initiate(self, coach_id: str, client_email: str) -> CoachClientLink:
        """Invite a client by email, creating a pending link.

        Raises ``NotFoundException`` when no user with *client_email* exists.
        """
        client = await User.find_one({"email": client_email})
        if client is None:
            raise NotFoundException(detail=f"No user found with email {client_email}")
        return await self._repo.create(coach_id=coach_id, client_id=str(client.id))

    async def accept(self, link_id: str, client_id: str) -> CoachClientLink:
        """Accept a pending link.

        Only the client referenced in the link may accept it.
        """
        link = await self._repo.get_by_id(link_id)
        if link.client_id != client_id:
            raise ForbiddenException(detail="Only the invited client can accept this link")
        if link.status != "pending":
            raise ForbiddenException(detail=f"Link is not pending (current status: {link.status})")
        return await self._repo.accept(link_id)

    async def revoke(self, link_id: str, user_id: str) -> CoachClientLink:
        """Revoke a link – either the coach or the client may do so."""
        link = await self._repo.get_by_id(link_id)
        if link.coach_id != user_id and link.client_id != user_id:
            raise ForbiddenException(detail="Only the coach or client can revoke this link")
        if link.status == "revoked":
            raise ForbiddenException(detail="Link is already revoked")
        return await self._repo.revoke(link_id)

    async def list_clients(
        self,
        coach_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[CoachClientLink], int]:
        """Return paginated coach-client links for a coach."""
        return await self._repo.list_by_coach(coach_id, skip=skip, limit=limit)
