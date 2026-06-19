from app.models.audit_log import AuditLog


class AuditLogRepository:
    """Data-access layer for the audit_logs collection."""

    async def create(
        self,
        actor_id: str,
        action: str,
        target_id: str,
        details: dict | None = None,
    ) -> AuditLog:
        """Insert a new audit log entry."""
        log = AuditLog(
            actor_id=actor_id,
            action=action,
            target_id=target_id,
            details=details or {},
        )
        await log.insert()
        return log

    async def list_by_actor(
        self,
        actor_id: str,
        skip: int = 0,
        limit: int = 50,
    ) -> tuple[list[AuditLog], int]:
        """Return paginated audit logs for a given actor."""
        query = {"actor_id": actor_id}
        total = await AuditLog.find(query).count()
        items = (
            await AuditLog.find(query)
            .sort("-timestamp")
            .skip(skip)
            .limit(limit)
            .to_list()
        )
        return items, total

    async def list_by_target(
        self,
        target_id: str,
        skip: int = 0,
        limit: int = 50,
    ) -> tuple[list[AuditLog], int]:
        """Return paginated audit logs for a given target."""
        query = {"target_id": target_id}
        total = await AuditLog.find(query).count()
        items = (
            await AuditLog.find(query)
            .sort("-timestamp")
            .skip(skip)
            .limit(limit)
            .to_list()
        )
        return items, total
