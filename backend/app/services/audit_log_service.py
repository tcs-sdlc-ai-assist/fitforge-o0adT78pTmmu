"""Service layer for audit logging."""

from app.models.audit_log import AuditLog
from app.repositories.audit_log_repo import AuditLogRepository


class AuditLogService:
    """Thin service wrapper around the audit log repository."""

    def __init__(self) -> None:
        self._repo = AuditLogRepository()

    async def log(
        self,
        actor_id: str,
        action: str,
        target_id: str,
        details: dict | None = None,
    ) -> AuditLog:
        """Record an audit log entry."""
        return await self._repo.create(
            actor_id=actor_id,
            action=action,
            target_id=target_id,
            details=details or {},
        )

    async def list_by_actor(
        self,
        actor_id: str,
        skip: int = 0,
        limit: int = 50,
    ) -> tuple[list[AuditLog], int]:
        """Return paginated audit logs for a given actor."""
        return await self._repo.list_by_actor(actor_id, skip=skip, limit=limit)
