"""Supplier model — vendors providing products to the fulfilment network."""

from datetime import date

from sqlalchemy import Date, Float, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin, generate_uuid


class Supplier(Base, TimestampMixin):
    """A raw-material or finished-goods supplier.

    Contract statuses
    -----------------
    - **active** — contract is in force.
    - **expired** — contract has ended.
    - **under_review** — contract is being renegotiated.
    """

    __tablename__ = "suppliers"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=generate_uuid,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    code: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False, index=True,
    )
    contact_person: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(20), nullable=False)
    address: Mapped[str] = mapped_column(String(500), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    country: Mapped[str] = mapped_column(
        String(100), default="India", nullable=False,
    )
    reliability_score: Mapped[float] = mapped_column(
        Float, default=80.0, nullable=False,
    )
    avg_lead_time_days: Mapped[float] = mapped_column(
        Float, default=7.0, nullable=False,
    )
    contract_start: Mapped[date] = mapped_column(Date, nullable=False)
    contract_end: Mapped[date] = mapped_column(Date, nullable=False)
    contract_status: Mapped[str] = mapped_column(
        String(20), default="active", nullable=False,
    )
    payment_terms: Mapped[str] = mapped_column(
        String(100), default="NET-30", nullable=False,
    )
    quality_rating: Mapped[float] = mapped_column(
        Float, default=4.0, nullable=False,
    )

    def __repr__(self) -> str:
        return f"<Supplier code={self.code!r} name={self.name!r}>"
