"""Analytics and forecasting API endpoints."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.dependencies import get_db
from app.services import forecast_service

router = APIRouter()


@router.get("/forecast/network-kpis")
async def forecast_network_kpis(horizon: int = Query(default=14, ge=1, le=90), db: AsyncSession = Depends(get_db)):
    result = await forecast_service.forecast_network_kpis(db, horizon)
    return result


@router.get("/anomalies")
async def detect_anomalies(db: AsyncSession = Depends(get_db)):
    anomalies = await forecast_service.detect_anomalies(db)
    return {
        "anomalies": anomalies,
        "count": len(anomalies),
        "high_severity": sum(1 for a in anomalies if a.get("severity") == "high"),
    }


@router.get("/kpi-history")
async def kpi_history(days: int = Query(default=30, ge=1, le=365), db: AsyncSession = Depends(get_db)):
    snapshots = await forecast_service.get_kpi_history(db, days)
    return {"snapshots": snapshots, "count": len(snapshots), "days": days}

from sqlalchemy import select, func
from datetime import datetime, timedelta, timezone
from app.models.rfid import RFIDEvent
from app.models.warehouse import Warehouse
from app.models.product import Product
@router.get("/rfid-hubs")
async def rfid_hubs(db: AsyncSession = Depends(get_db)):
    yesterday = datetime.now(timezone.utc) - timedelta(hours=24)
    # Group by warehouse and event type
    stmt = (
        select(
            Warehouse.name,
            RFIDEvent.event_type,
            func.count(RFIDEvent.id).label("count")
        )
        .join(Warehouse, RFIDEvent.warehouse_id == Warehouse.id)
        .where(RFIDEvent.event_type.in_(["tag_enter", "tag_exit"]))
        .where(RFIDEvent.processed_at >= yesterday)
        .group_by(Warehouse.name, RFIDEvent.event_type)
    )
    result = await db.execute(stmt)
    records = result.all()
    
    # Format into a dictionary keyed by warehouse
    hubs_data = {}
    for wh_name, evt_type, count in records:
        if wh_name not in hubs_data:
            hubs_data[wh_name] = {"hub": wh_name, "in": 0, "out": 0}
        if evt_type == "tag_enter":
            hubs_data[wh_name]["in"] += count
        elif evt_type == "tag_exit":
            hubs_data[wh_name]["out"] += count
            
    return list(hubs_data.values())

@router.get("/rfid-products")
async def rfid_products(db: AsyncSession = Depends(get_db)):
    recent_time = datetime.now(timezone.utc) - timedelta(hours=2)
    stmt = (
        select(
            Product.name,
            Product.sku,
            RFIDEvent.event_type,
            func.count(RFIDEvent.id).label("count")
        )
        .join(Product, RFIDEvent.product_id == Product.id)
        .where(RFIDEvent.event_type.in_(["tag_enter", "tag_exit"]))
        .where(RFIDEvent.processed_at >= recent_time)
        .group_by(Product.name, Product.sku, RFIDEvent.event_type)
    )
    result = await db.execute(stmt)
    records = result.all()
    
    prod_data = {}
    for p_name, p_sku, evt_type, count in records:
        if p_sku not in prod_data:
            prod_data[p_sku] = {"sku": p_sku, "name": p_name, "in": 0, "out": 0}
        if evt_type == "tag_enter":
            prod_data[p_sku]["in"] += count
        elif evt_type == "tag_exit":
            prod_data[p_sku]["out"] += count
            
    return list(prod_data.values())
