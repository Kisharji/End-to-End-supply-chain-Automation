"""Vehicle model — fleet assets assigned to warehouses."""

from datetime import date

from sqlalchemy import Date, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, generate_uuid


class Vehicle(Base, TimestampMixin):
    """A logistics vehicle used for last-mile or inter-hub transport.

    Types
    -----
    truck, van, bike, cargo_auto

    Statuses
    --------
    available, on_route, maintenance, breakdown
    """

    __tablename__ = "vehicles"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=generate_uuid,
    )
    registration_number: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False, index=True,
    )
    type: Mapped[str] = mapped_column(String(30), nullable=False)
    make: Mapped[str] = mapped_column(String(100), nullable=False)
    model_name: Mapped[str] = mapped_column(String(100), nullable=False)
    year: Mapped[int] = mapped_column(Integer, nullable=False)
    capacity_kg: Mapped[float] = mapped_column(Float, nullable=False)
    capacity_cbm: Mapped[float] = mapped_column(Float, nullable=False)
    fuel_type: Mapped[str] = mapped_column(String(30), nullable=False)
    warehouse_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("warehouses.id"), nullable=False, index=True,
    )
    driver_name: Mapped[str] = mapped_column(String(255), nullable=False)
    driver_phone: Mapped[str] = mapped_column(String(20), nullable=False)
    status: Mapped[str] = mapped_column(
        String(20), default="available", nullable=False,
    )
    current_latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    current_longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    last_maintenance: Mapped[date] = mapped_column(Date, nullable=False)
    next_maintenance: Mapped[date] = mapped_column(Date, nullable=False)
    odometer_km: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)

    # ── Relationships ──────────────────────────────────────────────────
    warehouse = relationship("Warehouse", back_populates="vehicles")
    shipments = relationship("Shipment", back_populates="vehicle", lazy="selectin")

    def __repr__(self) -> str:
        return f"<Vehicle reg={self.registration_number!r} type={self.type!r}>"
