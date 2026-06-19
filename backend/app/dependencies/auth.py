from fastapi import Depends

from app.core.security import get_current_user
from app.exceptions import ForbiddenException
from app.models import User


async def get_current_coach(
    current_user: User = Depends(get_current_user),
) -> User:
    """Return the current user only if they hold the ``coach`` role.

    Raises ``ForbiddenException`` when the authenticated user is not a coach.
    """
    if current_user.role != "coach":
        raise ForbiddenException("Only coaches can access this resource")
    return current_user
