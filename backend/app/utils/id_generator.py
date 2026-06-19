from uuid import uuid4


def generate_id() -> str:
    """Return a new random UUID as a string."""
    return str(uuid4())
