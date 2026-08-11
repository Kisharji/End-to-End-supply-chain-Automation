"""Warehouse model — physical fulfilment locations."""

from sqlalchemy import Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, generate_uuid


class Warehouse(Base, TimestampMixin):
    """A physical warehouse, fulfilment centre, or distribution hub.

    Types
    -----
    - **fulfillment_center** — handles picking, packing, and shipping.
    - **warehouse** — bulk storage facility.
    - **distribution_hub** — regional cross-dock / relay point.
    """

    __tablename__ = "warehouses"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=generate_uuid,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    code: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    type: Mapped[str] = mapped_column(String(50), nullable=False)
    address: Mapped[str] = mapped_column(String(500), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    pincode: Mapped[str] = mapped_column(String(10), nullable=False)
    country: Mapped[str] = mapped_column(
        String(100), default="India", nullable=False,
    )
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    capacity_sqft: Mapped[int] = mapped_column(Integer, nullable=False)
    current_utilization: Mapped[float] = mapped_column(
        Float, default=0.0, nullable=False,
    )
    zones: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    status: Mapped[str] = mapped_column(
        String(20), default="active", nullable=False,
    )
    manager_name: Mapped[str] = mapped_column(String(255), nullable=False)
    contact_phone: Mapped[str] = mapped_column(String(20), nullable=False)

    # ── Relationships ──────────────────────────────────────────────────
    inventories = relationship(
        "Inventory", back_populates="warehouse", lazy="selectin",
    )
    vehicles = relationship(
        "Vehicle", back_populates="warehouse", lazy="selectin",
    )
    orders = relationship(
        "Order", back_populates="warehouse", lazy="selectin",
    )
    shipments = relationship(
        "Shipment", back_populates="warehouse", lazy="selectin",
    )
    rfid_events = relationship(
        "RFIDEvent", back_populates="warehouse", lazy="selectin",
    )
    alerts = relationship(
        "Alert",
        primaryjoin="and_(foreign(Alert.entity_id)==Warehouse.id, Alert.entity_type=='warehouse')",
        viewonly=True,
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<Warehouse code={self.code!r} city={self.city!r}>"
