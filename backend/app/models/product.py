"""Product model — catalogue items tracked across the fulfilment network."""

from sqlalchemy import Boolean, Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, generate_uuid


class Product(Base, TimestampMixin):
    """A stock-keeping unit (SKU) in the product catalogue.

    Statuses
    --------
    - **active** — currently sold and stocked.
    - **discontinued** — no longer sold.
    - **seasonal** — available only during specific periods.
    """

    __tablename__ = "products"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=generate_uuid,
    )
    sku: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False, index=True,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(String(1000), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    subcategory: Mapped[str] = mapped_column(String(100), nullable=False)
    brand: Mapped[str] = mapped_column(String(100), nullable=False)
    unit_price: Mapped[float] = mapped_column(Float, nullable=False)
    cost_price: Mapped[float] = mapped_column(Float, nullable=False)
    weight_kg: Mapped[float] = mapped_column(Float, nullable=False)
    length_cm: Mapped[float] = mapped_column(Float, nullable=False)
    width_cm: Mapped[float] = mapped_column(Float, nullable=False)
    height_cm: Mapped[float] = mapped_column(Float, nullable=False)
    is_fragile: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_hazardous: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    shelf_life_days: Mapped[int | None] = mapped_column(
        Integer, nullable=True, default=None,
    )
    status: Mapped[str] = mapped_column(
        String(20), default="active", nullable=False,
    )

    # ── Relationships ──────────────────────────────────────────────────
    inventories = relationship(
        "Inventory", back_populates="product", lazy="selectin",
    )
    rfid_events = relationship(
        "RFIDEvent", back_populates="product", lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<Product sku={self.sku!r} name={self.name!r}>"
