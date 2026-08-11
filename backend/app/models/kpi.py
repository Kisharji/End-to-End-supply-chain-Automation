"""KPI snapshot model — periodic performance metrics for the fulfillment network."""

from datetime import date

from sqlalchemy import Date, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin, generate_uuid


class KPISnapshot(TimestampMixin, Base):
    """A point-in-time snapshot of key performance indicators.

    When ``warehouse_id`` is NULL the snapshot represents company-wide metrics.
    """

    __tablename__ = "kpi_snapshots"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    warehouse_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("warehouses.id"), nullable=True, index=True
    )
    snapshot_date: Mapped[date] = mapped_column(Date, index=True)
    period_type: Mapped[str] = mapped_column(String(10))  # daily / weekly / monthly

    # Operational KPIs
    fill_rate: Mapped[float] = mapped_column(Float, default=0.0)
    on_time_delivery_rate: Mapped[float] = mapped_column(Float, default=0.0)
    order_accuracy: Mapped[float] = mapped_column(Float, default=0.0)
    inventory_turnover: Mapped[float] = mapped_column(Float, default=0.0)
    avg_order_processing_time_hrs: Mapped[float] = mapped_column(Float, default=0.0)
    cost_per_order: Mapped[float] = mapped_column(Float, default=0.0)
    return_rate: Mapped[float] = mapped_column(Float, default=0.0)
    customer_satisfaction: Mapped[float] = mapped_column(Float, default=0.0)
    warehouse_utilization: Mapped[float] = mapped_column(Float, default=0.0)

    # Sustainability
    carbon_footprint_kg: Mapped[float | None] = mapped_column(Float, nullable=True)

    # Volume metrics
    total_orders: Mapped[int] = mapped_column(Integer, default=0)
    total_revenue: Mapped[float] = mapped_column(Float, default=0.0)
    total_shipments: Mapped[int] = mapped_column(Integer, default=0)

    def __repr__(self) -> str:
        scope = self.warehouse_id or "company-wide"
        return f"<KPISnapshot {self.snapshot_date} ({scope})>"
