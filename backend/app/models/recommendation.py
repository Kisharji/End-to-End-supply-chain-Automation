"""Recommendation model — AI-generated actions requiring human approval."""

from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin, generate_uuid


class Recommendation(TimestampMixin, Base):
    """An AI-generated recommendation linked to an alert or agent analysis.

    Supports the full human-in-the-loop workflow: pending → approved / rejected / modified.
    """

    __tablename__ = "recommendations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    alert_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("alerts.id"), nullable=True, index=True
    )
    type: Mapped[str] = mapped_column(String(30), index=True)
    # reorder / transfer / reroute / backup_supplier / priority_change / policy_update
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text)
    rationale: Mapped[str] = mapped_column(Text)  # AI explanation
    confidence_score: Mapped[float] = mapped_column(Float, default=0.0)
    estimated_impact: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    # { cost_savings, time_savings, risk_reduction }
    proposed_action: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="pending", index=True)
    # pending / approved / rejected / modified / expired
    decided_by: Mapped[str | None] = mapped_column(String(100), nullable=True)
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    decision_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    execution_status: Mapped[str | None] = mapped_column(String(20), nullable=True)
    # not_started / in_progress / completed / failed
    outcome: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    def __repr__(self) -> str:
        return f"<Recommendation [{self.status}] {self.title}>"
