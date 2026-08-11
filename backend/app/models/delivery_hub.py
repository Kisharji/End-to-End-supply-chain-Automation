"""DeliveryHub model — regional last-mile delivery nodes."""

from sqlalchemy import ForeignKey, Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin, generate_uuid


class DeliveryHub(Base, TimestampMixin):
    """A regional delivery hub used for last-mile sortation and dispatch.

    Hubs are child nodes of parent warehouses and serve as the final
    staging point before delivery to customers.
    """

    __tablename__ = "delivery_hubs"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=generate_uuid,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    code: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False, index=True,
    )
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    capacity_packages: Mapped[int] = mapped_column(Integer, nullable=False)
    current_load: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    parent_warehouse_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("warehouses.id"), nullable=False, index=True,
    )
    status: Mapped[str] = mapped_column(
        String(20), default="active", nullable=False,
    )
    contact_phone: Mapped[str] = mapped_column(String(20), nullable=False)

    def __repr__(self) -> str:
        return f"<DeliveryHub code={self.code!r} city={self.city!r}>"
