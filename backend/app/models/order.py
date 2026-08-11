"""Order model — customer purchase orders managed through the fulfilment pipeline."""

from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, generate_uuid


class Order(Base, TimestampMixin):
    """A customer order progressing through the fulfilment workflow.

    Statuses
    --------
    pending → confirmed → processing → packed → shipped → in_transit → delivered
    At any stage an order can be ``cancelled`` or ``returned``.
    """

    __tablename__ = "orders"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=generate_uuid,
    )
    order_number: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False, index=True,
    )
    customer_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("customers.id"), nullable=False, index=True,
    )
    warehouse_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("warehouses.id"), nullable=False, index=True,
    )
    status: Mapped[str] = mapped_column(
        String(30), default="pending", nullable=False, index=True,
    )
    priority: Mapped[str] = mapped_column(
        String(20), default="standard", nullable=False,
    )
    items: Mapped[dict | list | None] = mapped_column(JSON, nullable=True)
    item_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    subtotal: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    shipping_cost: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    tax: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    total_amount: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    payment_method: Mapped[str] = mapped_column(
        String(50), default="prepaid", nullable=False,
    )
    payment_status: Mapped[str] = mapped_column(
        String(30), default="pending", nullable=False,
    )
    ordered_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False,
    )
    confirmed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True,
    )
    packed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True,
    )
    shipped_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True,
    )
    delivered_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True,
    )
    promised_delivery_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False,
    )
    delivery_address: Mapped[str] = mapped_column(String(500), nullable=False)
    notes: Mapped[str | None] = mapped_column(String(1000), nullable=True)

    # ── Relationships ──────────────────────────────────────────────────
    warehouse = relationship("Warehouse", back_populates="orders")
    shipments = relationship("Shipment", back_populates="order", lazy="selectin")

    def __repr__(self) -> str:
        return f"<Order number={self.order_number!r} status={self.status!r}>"
