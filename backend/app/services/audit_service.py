"""Audit log service."""

from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.audit_log import AuditLog
from app.schemas.audit_log import AuditLogCreate

class AuditService:
    @staticmethod
    async def create_log(db: AsyncSession, log_in: AuditLogCreate) -> AuditLog:
        """Create a new audit log entry."""
        log = AuditLog(**log_in.model_dump())
        db.add(log)
        await db.commit()
        await db.refresh(log)
        return log

    @staticmethod
    async def get_logs(db: AsyncSession, skip: int = 0, limit: int = 50) -> tuple[list[AuditLog], int]:
        """Get audit logs with pagination."""
        count_query = select(func.count()).select_from(AuditLog)
        total = await db.scalar(count_query)
        
        query = select(AuditLog).order_by(desc(AuditLog.timestamp)).offset(skip).limit(limit)
        result = await db.execute(query)
        logs = list(result.scalars().all())
        
        return logs, total
