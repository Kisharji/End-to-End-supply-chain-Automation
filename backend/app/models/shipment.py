"""Shipment model — physical package tracking through the logistics network."""

from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, generate_uuid


class Shipment(Base, TimestampMixin):
    """A shipment carrying one or more order items from warehouse to customer.

    Statuses
    --------
    preparing → dispatched → in_transit → out_for_delivery → delivered
    May also be ``failed`` or ``returned``.
    """

    __tablename__ = "shipments"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=generate_uuid,
    )
    tracking_number: Mapped[str] = mapped_column(
        String(100), unique=True, nullable=False, index=True,
    )
    order_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("orders.id"), nullable=False, index=True,
    )
    warehouse_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("warehouses.id"), nullable=False, index=True,
    )
    vehicle_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("vehicles.id"), nullable=True,
    )
    route_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("routes.id"), nullable=True,
    )
    status: Mapped[str] = mapped_column(
        String(30), default="preparing", nullable=False, index=True,
    )
    carrier: Mapped[str] = mapped_column(String(100), nullable=False)
    weight_kg: Mapped[float] = mapped_column(Float, nullable=False)
    estimated_delivery: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False,
    )
    actual_delivery: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True,
    )
    shipped_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True,
    )
    current_latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    current_longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    last_location_update: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True,
    )
    delivery_attempts: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    delivery_proof: Mapped[str | None] = mapped_column(String(500), nullable=True)
    notes: Mapped[str | None] = mapped_column(String(1000), nullable=True)

    # ── Relationships ──────────────────────────────────────────────────
    order = relationship("Order", back_populates="shipments")
    warehouse = relationship("Warehouse", back_populates="shipments")
    vehicle = relationship("Vehicle", back_populates="shipments")
    route = relationship("Route", back_populates="shipments")

    def __repr__(self) -> str:
        return f"<Shipment tracking={self.tracking_number!r} status={self.status!r}>"
