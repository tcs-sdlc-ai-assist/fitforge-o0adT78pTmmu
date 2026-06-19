"""Authentication service – registration, login, and user lookup."""

from beanie import PydanticObjectId

from app.core.security import create_access_token, hash_password, verify_password
from app.exceptions import DuplicateException, NotFoundException, UnauthorizedException
from app.models.user import User
from app.schemas.auth_schemas import UserCreate


class AuthService:
    """Handles user authentication and registration.

    Uses the ``User`` Beanie document directly (no dedicated repository)
    because user persistence is tightly coupled to auth logic.
    """

    @staticmethod
    async def register(data: UserCreate) -> User:
        """Register a new user account.

        Raises ``DuplicateException`` if the email is already taken.
        """
        existing = await User.find_one(User.email == data.email)
        if existing is not None:
            raise DuplicateException(detail="A user with this email already exists")

        user = User(
            email=data.email,
            hashed_password=hash_password(data.password),
            display_name=data.display_name,
            role=data.role,
        )
        await user.insert()
        return user

    @staticmethod
    async def login(email: str, password: str) -> dict:
        """Authenticate a user and return a JWT access token.

        Raises ``UnauthorizedException`` on invalid credentials.
        """
        user = await User.find_one(User.email == email)
        if user is None:
            raise UnauthorizedException(detail="Invalid email or password")

        if not verify_password(password, user.hashed_password):
            raise UnauthorizedException(detail="Invalid email or password")

        access_token = create_access_token(data={"sub": str(user.id)})
        return {"access_token": access_token, "token_type": "bearer"}

    @staticmethod
    async def get_user_by_id(user_id: str) -> User:
        """Fetch a user by their id.

        Raises ``NotFoundException`` if the user does not exist.
        """
        user = await User.get(PydanticObjectId(user_id))
        if user is None:
            raise NotFoundException(detail=f"User {user_id} not found")
        return user
