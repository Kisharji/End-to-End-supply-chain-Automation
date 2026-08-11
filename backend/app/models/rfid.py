"""RFID and Virtual ESP32 models for the simulated IoT pipeline.

Contains three models:
- ``RFIDEvent``  – individual tag read/write events
- ``RFIDReader`` – virtual RFID reader hardware
- ``ESP32Device`` – virtual ESP32 edge processing units
"""

from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, generate_uuid


class RFIDEvent(TimestampMixin, Base):
    """Represents a single RFID tag scan event processed through the virtual pipeline."""

    __tablename__ = "rfid_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    tag_id: Mapped[str] = mapped_column(String(50), index=True)
    reader_id: Mapped[str] = mapped_column(String(50), index=True)
    esp32_device_id: Mapped[str] = mapped_column(String(50), index=True)
    warehouse_id: Mapped[str] = mapped_column(String(36), ForeignKey("warehouses.id"), index=True)
    product_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("products.id"), nullable=True)
    event_type: Mapped[str] = mapped_column(String(20))  # tag_read / tag_write / tag_enter / tag_exit / tag_move
    zone: Mapped[str | None] = mapped_column(String(50), nullable=True)
    signal_strength: Mapped[float] = mapped_column(Float, default=0.0)
    is_valid: Mapped[bool] = mapped_column(Boolean, default=True)
    is_duplicate: Mapped[bool] = mapped_column(Boolean, default=False)
    raw_data: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    processed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    batch_id: Mapped[str | None] = mapped_column(String(50), nullable=True)

    # Relationships
    warehouse = relationship("Warehouse", back_populates="rfid_events")
    product = relationship("Product", back_populates="rfid_events")

    def __repr__(self) -> str:
        return f"<RFIDEvent tag={self.tag_id} type={self.event_type}>"


class RFIDReader(TimestampMixin, Base):
    """Virtual RFID reader installed at a warehouse location."""

    __tablename__ = "rfid_readers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    reader_id: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    warehouse_id: Mapped[str] = mapped_column(String(36), ForeignKey("warehouses.id"))
    location: Mapped[str] = mapped_column(String(100))
    zone: Mapped[str] = mapped_column(String(50))
    status: Mapped[str] = mapped_column(String(20), default="active")  # active / inactive / error
    last_heartbeat: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    warehouse = relationship("Warehouse")

    def __repr__(self) -> str:
        return f"<RFIDReader {self.reader_id} status={self.status}>"


class ESP32Device(TimestampMixin, Base):
    """Virtual ESP32 edge-processing device that buffers and forwards RFID events."""

    __tablename__ = "esp32_devices"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    device_id: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    warehouse_id: Mapped[str] = mapped_column(String(36), ForeignKey("warehouses.id"))
    firmware_version: Mapped[str] = mapped_column(String(20), default="1.0.0")
    status: Mapped[str] = mapped_column(String(20), default="online")  # online / offline / error
    ip_address: Mapped[str] = mapped_column(String(45))
    last_heartbeat: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    buffer_size: Mapped[int] = mapped_column(Integer, default=0)
    uptime_hours: Mapped[float] = mapped_column(Float, default=0.0)

    warehouse = relationship("Warehouse")

    def __repr__(self) -> str:
        return f"<ESP32Device {self.device_id} status={self.status}>"
