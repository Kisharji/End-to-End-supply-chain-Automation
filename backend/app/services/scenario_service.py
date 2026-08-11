"""Scenario injection service — creates alerts in DB for each scenario type."""
import uuid
from datetime import datetime, timezone
from typing import Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.alert import Alert


SCENARIO_ALERT_MAP: dict[str, dict[str, Any]] = {
    "demand_spike": {
        "alert_type": "demand_spike",
        "severity": "high",
        "source_agent": "demand_agent",
        "entity_type": "product_category",
        "title": "Demand spike detected — surge in order volume",
        "message": "Order volume increased 340% above baseline forecast. Stockout risk for 12 SKUs within 6 hours.",
        "impact": {"affected_skus": 47, "demand_increase_pct": 340, "estimated_stockout_hrs": 6, "revenue_at_risk_inr": 420000},
    },
    "supplier_delay": {
        "alert_type": "supplier_delay",
        "severity": "high",
        "source_agent": "supplier_agent",
        "entity_type": "supplier",
        "title": "Supplier delivery delay — 3+ days impact",
        "message": "RapidPack Solutions has delayed 18 shipments by an average of 3.2 days. Alternate supplier activation required.",
        "impact": {"delayed_shipments": 18, "avg_delay_days": 3.2, "at_risk_inventory_inr": 1420000},
    },
    "route_closure": {
        "alert_type": "route_closure",
        "severity": "high",
        "source_agent": "route_agent",
        "entity_type": "route",
        "title": "Route closure — NH48 blocked",
        "message": "NH48 blocked due to accident near km 142. 89 shipments affected. Rerouting via NH58 adds 4.5h delay.",
        "impact": {"affected_routes": 3, "detour_km": 180, "delay_hrs": 4.5, "affected_shipments": 89},
    },
    "rfid_failure": {
        "alert_type": "rfid_failure",
        "severity": "medium",
        "source_agent": "inventory_agent",
        "entity_type": "rfid_device",
        "title": "RFID reader failure — inventory blind spot",
        "message": "4 RFID readers offline in zones Z02–Z04. 128 SKUs have no real-time tracking. Manual scan fallback activated.",
        "impact": {"offline_readers": 4, "affected_zone": "Z02-Z04", "blind_skus": 128},
    },
    "warehouse_fire": {
        "alert_type": "warehouse_fire",
        "severity": "critical",
        "source_agent": "meta_agent",
        "entity_type": "warehouse",
        "title": "CRITICAL — Warehouse fire alert",
        "message": "Fire alarm triggered in Sector B. Emergency evacuation required. 23% of inventory at risk. Rerouting all inbound shipments.",
        "impact": {"evacuation_required": True, "affected_inventory_pct": 23, "orders_impacted": 340},
    },
    "truck_breakdown": {
        "alert_type": "truck_breakdown",
        "severity": "medium",
        "source_agent": "transport_agent",
        "entity_type": "vehicle",
        "title": "Vehicle breakdown — in-transit shipments stranded",
        "message": "Vehicle MH-01-AB-2234 has broken down at NH48 km 142. 12 orders in transit. Rescue vehicle dispatched.",
        "impact": {"vehicle_id": "MH-01-AB-2234", "in_transit_orders": 12, "location": "NH48 km 142"},
    },
    "cyber_attack": {
        "alert_type": "cyber_attack",
        "severity": "critical",
        "source_agent": "meta_agent",
        "entity_type": "system",
        "title": "CRITICAL — Cyber security incident detected",
        "message": "Suspicious activity detected in WMS and OMS. Possible ransomware. 890 orders frozen. IR team activated.",
        "impact": {"systems_affected": ["WMS", "OMS", "TMS"], "estimated_downtime_hrs": 3, "orders_frozen": 890},
    },
}


async def inject_scenario(db: AsyncSession, scenario_type: str, severity: str, warehouse_id: str | None, duration_hours: float) -> dict:
    """Inject a scenario by creating an Alert record and returning impact assessment."""
    config = SCENARIO_ALERT_MAP.get(scenario_type)
    if not config:
        return {"error": f"Unknown scenario type: {scenario_type}"}

    # Override severity if provided
    effective_severity = severity if severity else config["severity"]

    alert = Alert(
        id=str(uuid.uuid4()),
        alert_type=config["alert_type"],
        severity=effective_severity,
        source_agent=config["source_agent"],
        entity_type=config["entity_type"],
        entity_id=warehouse_id or str(uuid.uuid4()),
        title=config["title"],
        message=config["message"],
        details={**config["impact"], "duration_hours": duration_hours, "scenario_injected": True},
        status="active",
    )
    db.add(alert)
    await db.commit()
    await db.refresh(alert)

    return {
        "scenario_id": alert.id,
        "type": scenario_type,
        "status": "injected",
        "message": f"Scenario '{scenario_type}' injected successfully",
        "impact": config["impact"],
        "created_at": alert.created_at.isoformat() if alert.created_at else datetime.now(timezone.utc).isoformat(),
    }


async def list_active_scenarios(db: AsyncSession) -> list[dict]:
    """Return active scenario-type alerts."""
    scenario_types = list(SCENARIO_ALERT_MAP.keys())
    result = await db.execute(
        select(Alert)
        .where(Alert.alert_type.in_(scenario_types))
        .where(Alert.status == "active")
        .order_by(Alert.created_at.desc())
        .limit(20)
    )
    alerts = result.scalars().all()
    return [
        {
            "id": a.id,
            "type": a.alert_type,
            "severity": a.severity,
            "title": a.title,
            "status": a.status,
            "created_at": a.created_at.isoformat() if a.created_at else None,
        }
        for a in alerts
    ]


async def resolve_scenario(db: AsyncSession, scenario_id: str) -> dict:
    """Mark a scenario alert as resolved."""
    result = await db.execute(select(Alert).where(Alert.id == scenario_id))
    alert = result.scalar_one_or_none()
    if not alert:
        return {"error": "Scenario not found"}
    alert.status = "resolved"
    alert.resolved_at = datetime.now(timezone.utc)
    await db.commit()
    return {"scenario_id": scenario_id, "status": "resolved", "message": "Scenario resolved"}
