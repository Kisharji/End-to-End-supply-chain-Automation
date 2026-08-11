"""SQLAlchemy ORM model registry.

Importing this module ensures every model is registered with ``Base.metadata``
so that Alembic auto-generation and ``create_all()`` discover all tables.
"""

from app.models.base import Base, TimestampMixin  # noqa: F401

# Core entities
from app.models.user import User  # noqa: F401
from app.models.warehouse import Warehouse  # noqa: F401
from app.models.product import Product  # noqa: F401
from app.models.supplier import Supplier  # noqa: F401
from app.models.inventory import Inventory  # noqa: F401
from app.models.customer import Customer  # noqa: F401
from app.models.order import Order  # noqa: F401
from app.models.shipment import Shipment  # noqa: F401
from app.models.vehicle import Vehicle  # noqa: F401
from app.models.route import Route  # noqa: F401
from app.models.delivery_hub import DeliveryHub  # noqa: F401

# IoT / RFID pipeline
from app.models.rfid import RFIDEvent, RFIDReader, ESP32Device  # noqa: F401

# Intelligence layer
from app.models.alert import Alert  # noqa: F401
from app.models.recommendation import Recommendation  # noqa: F401
from app.models.incident import Incident  # noqa: F401
from app.models.kpi import KPISnapshot  # noqa: F401

# Audit & compliance
from app.models.audit_log import AuditLog  # noqa: F401
from app.models.conversation import Conversation, Message  # noqa: F401

__all__ = [
    "Base",
    "TimestampMixin",
    "User",
    "Warehouse",
    "Product",
    "Supplier",
    "Inventory",
    "Customer",
    "Order",
    "Shipment",
    "Vehicle",
    "Route",
    "DeliveryHub",
    "RFIDEvent",
    "RFIDReader",
    "ESP32Device",
    "Alert",
    "Recommendation",
    "Incident",
    "KPISnapshot",
    "AuditLog",
    "Conversation",
    "Message",
]
