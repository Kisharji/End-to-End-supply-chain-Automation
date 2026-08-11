"""Route model — logistics corridors connecting warehouses and delivery hubs."""

from sqlalchemy import Float, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, generate_uuid


class Route(Base, TimestampMixin):
    """A transport route between an origin warehouse and a destination hub / city.

    Statuses
    --------
    - **active** — route is operational.
    - **closed** — route temporarily or permanently closed.
    - **congested** — experiencing significant delays.
    """

    __tablename__ = "routes"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=generate_uuid,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    code: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False, index=True,
    )
    origin_warehouse_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("warehouses.id"), nullable=False, index=True,
    )
    destination_hub_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("delivery_hubs.id"), nullable=True,
    )
    origin_city: Mapped[str] = mapped_column(String(100), nullable=False)
    destination_city: Mapped[str] = mapped_column(String(100), nullable=False)
    distance_km: Mapped[float] = mapped_column(Float, nullable=False)
    estimated_time_hrs: Mapped[float] = mapped_column(Float, nullable=False)
    traffic_factor: Mapped[float] = mapped_column(
        Float, default=1.0, nullable=False,
    )
    toll_cost: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    fuel_cost_estimate: Mapped[float] = mapped_column(
        Float, default=0.0, nullable=False,
    )
    status: Mapped[str] = mapped_column(
        String(20), default="active", nullable=False,
    )
    road_condition: Mapped[str] = mapped_column(
        String(20), default="good", nullable=False,
    )

    # ── Relationships ──────────────────────────────────────────────────
    shipments = relationship("Shipment", back_populates="route", lazy="selectin")

    def __repr__(self) -> str:
        return f"<Route code={self.code!r} {self.origin_city}→{self.destination_city}>"
