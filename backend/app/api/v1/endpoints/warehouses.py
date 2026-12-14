"""Warehouse listing endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_active_user, get_db
from app.models.user import User
from app.models.warehouse import Warehouse
from app.schemas.warehouse import WarehouseListResponse, WarehouseResponse

router = APIRouter()


@router.get("/", response_model=WarehouseListResponse)
async def list_warehouses(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    _current_user: User = Depends(get_current_active_user),
):
    """List all warehouses with pagination."""
    count_result = await db.execute(select(func.count()).select_from(Warehouse))
    total = count_result.scalar_one()

    result = await db.execute(select(Warehouse).offset(skip).limit(limit))
    warehouses = list(result.scalars().all())
    return WarehouseListResponse(
        warehouses=[WarehouseResponse.model_validate(w) for w in warehouses],
        total=total,
    )


@router.get("/{warehouse_id}", response_model=WarehouseResponse)
async def get_warehouse(
    warehouse_id: str,
    db: AsyncSession = Depends(get_db),
    _current_user: User = Depends(get_current_active_user),
):
    """Get a single warehouse by ID."""
    result = await db.execute(select(Warehouse).where(Warehouse.id == warehouse_id))
    warehouse = result.scalar_one_or_none()
    if not warehouse:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Warehouse not found")
    return WarehouseResponse.model_validate(warehouse)


@router.get("/network/topology")
async def get_network_topology(
    db: AsyncSession = Depends(get_db),
    _current_user: User = Depends(get_current_active_user),
):
    """Return live React Flow node and edge graph data connecting warehouses, hubs, and RFID readers."""
    from app.models import DeliveryHub, RFIDReader, Route

    # Query items
    wh_result = await db.execute(select(Warehouse))
    warehouses = wh_result.scalars().all()

    hub_result = await db.execute(select(DeliveryHub))
    hubs = hub_result.scalars().all()

    rfid_result = await db.execute(select(RFIDReader).limit(30))
    readers = rfid_result.scalars().all()

    route_result = await db.execute(select(Route))
    routes = route_result.scalars().all()

    nodes = []
    edges = []

    # Map positions
    wh_positions = {
        "Mumbai": {"x": 140, "y": 180},
        "Delhi": {"x": 140, "y": 420},
        "Bangalore": {"x": 140, "y": 660},
        "Hyderabad": {"x": 140, "y": 900},
        "Chennai": {"x": 140, "y": 1140}
    }
    hub_positions = {
        "Pune": {"x": 620, "y": 120},
        "Lucknow": {"x": 620, "y": 300},
        "Kochi": {"x": 620, "y": 480},
        "Jaipur": {"x": 620, "y": 660},
        "Kolkata": {"x": 620, "y": 840}
    }

    # Add Warehouse Nodes
    wh_map = {}
    for idx, w in enumerate(warehouses):
        pos = wh_positions.get(w.city, {"x": 140, "y": 180 + (idx * 240)})
        wh_map[w.id] = f"wh-{w.id}"
        nodes.append({
            "id": f"wh-{w.id}",
            "type": "warehouse",
            "position": pos,
            "data": {
                "label": w.name.replace(" Fulfillment Center", " FC").replace(" Tech Warehouse", " FC").replace(" Mega Hub", " Hub").replace(" Port Warehouse", " FC"),
                "city": f"{w.city}, {w.state}",
                "utilization": float(w.current_utilization),
                "orders": int(w.capacity_sqft // 50),
                "lat": float(w.latitude),
                "lng": float(w.longitude),
                "status": w.status
            }
        })

    # Add Delivery Hub Nodes
    hub_map = {}
    for idx, h in enumerate(hubs):
        pos = hub_positions.get(h.city, {"x": 620, "y": 120 + (idx * 180)})
        hub_map[h.id] = f"hub-{h.id}"
        nodes.append({
            "id": f"hub-{h.id}",
            "type": "hub",
            "position": pos,
            "data": {
                "label": h.name,
                "load": int(h.current_load),
                "lat": float(h.latitude),
                "lng": float(h.longitude)
            }
        })


    # Add RFID Nodes (limit to max 3 per warehouse to avoid clutter)
    wh_rfid_counts = {}
    for r in readers:
        wh_id = r.warehouse_id
        wh_rfid_counts[wh_id] = wh_rfid_counts.get(wh_id, 0) + 1
        if wh_rfid_counts[wh_id] > 2:
            continue  # Max 2 readers shown per warehouse on digital twin

        # Find parent warehouse coordinates
        wh_node = next((n for n in nodes if n["id"] == f"wh-{wh_id}"), None)
        if not wh_node:
            continue

        w_y = wh_node["position"]["y"]
        offset_y = -20 if wh_rfid_counts[wh_id] == 1 else 25
        r_id = f"rfid-{r.id}"

        nodes.append({
            "id": r_id,
            "type": "rfid",
            "position": {"x": -40, "y": w_y + offset_y},
            "data": {
                "label": r.reader_id,
                "status": "warning" if r.status == "error" else r.status,
                "reads": 142 if r.status == "active" else 0
            }
        })

        # Edge from RFID Reader to Warehouse
        edges.append({
            "id": f"e-rfid-{r.id}",
            "source": r_id,
            "target": f"wh-{wh_id}",
            "style": {
                "stroke": "#388bfd" if r.status == "active" else "#d29922",
                "strokeWidth": 0.8,
                "opacity": 0.6,
                "strokeDasharray": "4 4"
            }
        })

    # Add Routes/Edges between Warehouses and Hubs
    for route in routes:
        source_id = wh_map.get(route.origin_warehouse_id)
        target_id = hub_map.get(route.destination_hub_id)
        if not source_id or not target_id:
            continue

        is_congested = route.status == "congested"
        stroke_color = "#d29922" if is_congested else "#388bfd"
        stroke_width = 1.5 if is_congested else 1.0

        edges.append({
            "id": f"e-route-{route.id}",
            "source": source_id,
            "target": target_id,
            "animated": not is_congested,
            "style": {
                "stroke": stroke_color,
                "strokeWidth": stroke_width,
                "opacity": 0.7 if is_congested else 0.4
            }
        })

    return {
        "nodes": nodes,
        "edges": edges,
        "summary": {
            "warehouses_count": len(warehouses),
            "hubs_count": len(hubs),
            "routes_count": len(routes),
            "readers_count": len(readers)
        }
    }

