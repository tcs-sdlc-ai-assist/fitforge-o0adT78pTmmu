from fastapi import Depends

from app.core.security import get_current_user
from app.exceptions import ForbiddenException
from app.models import CoachClientLink, User


async def verify_coach_client_consent(
    client_id: str,
    current_user: User = Depends(get_current_user),
) -> CoachClientLink:
    """Verify the authenticated coach has an active consent link with the given client.

    Raises ``ForbiddenException`` when the caller is not a coach or when no
    active ``CoachClientLink`` exists between the coach and the client.
    """
    if current_user.role != "coach":
        raise ForbiddenException("Only coaches can access this resource")

    link = await CoachClientLink.find_one(
        CoachClientLink.coach_id == str(current_user.id),
        CoachClientLink.client_id == client_id,
        CoachClientLink.status == "active",
    )

    if link is None:
        raise ForbiddenException("No active consent link with this client")

    return link
