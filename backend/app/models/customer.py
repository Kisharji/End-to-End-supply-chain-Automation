"""Customer model — end consumers placing orders."""

from datetime import date

from sqlalchemy import Date, Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin, generate_uuid


class Customer(Base, TimestampMixin):
    """A customer who places orders through the fulfilment network.

    Segments
    --------
    - **premium** — high-value, priority handling.
    - **regular** — standard service level.
    - **economy** — cost-optimised fulfilment.
    """

    __tablename__ = "customers"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=generate_uuid,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    phone: Mapped[str] = mapped_column(String(20), nullable=False)
    address: Mapped[str] = mapped_column(String(500), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    pincode: Mapped[str] = mapped_column(String(10), nullable=False)
    segment: Mapped[str] = mapped_column(
        String(20), default="regular", nullable=False,
    )
    lifetime_value: Mapped[float] = mapped_column(
        Float, default=0.0, nullable=False,
    )
    total_orders: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    registration_date: Mapped[date] = mapped_column(Date, nullable=False)

    def __repr__(self) -> str:
        return f"<Customer name={self.name!r} segment={self.segment!r}>"
