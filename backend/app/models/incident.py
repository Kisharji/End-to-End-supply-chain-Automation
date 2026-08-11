"""Incident model — tracks disruptions, scenarios, and their resolution."""

from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin, generate_uuid


class Incident(TimestampMixin, Base):
    """Records a disruption event within the fulfillment network.

    Incidents may be organic (detected by agents) or injected through the
    manual scenario injection panel for demonstration purposes.
    """

    __tablename__ = "incidents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    incident_number: Mapped[str] = mapped_column(String(30), unique=True, index=True)
    type: Mapped[str] = mapped_column(String(30), index=True)
    # demand_spike / flash_sale / supplier_delay / truck_breakdown / warehouse_outage
    # route_closure / severe_weather / traffic_congestion / product_recall
    # rfid_failure / esp32_failure / inventory_theft / overstock / low_stock
    # cyber_incident / labor_strike
    severity: Mapped[str] = mapped_column(String(10), index=True)  # critical / high / medium / low
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text)
    affected_entity_type: Mapped[str] = mapped_column(String(20))
    affected_entity_id: Mapped[str] = mapped_column(String(36))
    warehouse_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("warehouses.id"), nullable=True, index=True
    )
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    detected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    recovery_time_hours: Mapped[float | None] = mapped_column(Float, nullable=True)
    estimated_cost_impact: Mapped[float | None] = mapped_column(Float, nullable=True)
    actual_cost_impact: Mapped[float | None] = mapped_column(Float, nullable=True)
    root_cause: Mapped[str | None] = mapped_column(Text, nullable=True)
    resolution_steps: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    lessons_learned: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_simulated: Mapped[bool] = mapped_column(Boolean, default=False)

    def __repr__(self) -> str:
        return f"<Incident [{self.severity}] {self.incident_number}: {self.title}>"
