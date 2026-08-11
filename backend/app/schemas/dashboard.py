"""Dashboard aggregation schemas."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel


class AlertSummary(BaseModel):
    """Lightweight alert representation for the dashboard."""
    id: str
    alert_type: str
    severity: str
    title: str
    message: str
    source_agent: str
    created_at: str
    status: str


class DashboardSummary(BaseModel):
    """Aggregated KPIs and activity feed for the main control tower view."""

    # Entity counts
    total_warehouses: int = 0
    total_products: int = 0
    total_orders: int = 0
    total_customers: int = 0
    total_inventory_items: int = 0
    total_active_alerts: int = 0
    total_shipments_in_transit: int = 0
    total_vehicles: int = 0
    total_suppliers: int = 0
    total_routes: int = 0

    # Operational KPIs
    fill_rate: float = 0.0
    on_time_delivery_rate: float = 0.0
    revenue_today: float = 0.0

    # Activity feeds
    recent_alerts: list[AlertSummary] = []
    inventory_health: dict[str, Any] = {}
    order_status_distribution: dict[str, int] = {}
    rfid_heatmap_data: list[dict[str, Any]] = []
