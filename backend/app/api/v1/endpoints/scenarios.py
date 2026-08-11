"""Scenario injection API endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Literal, Optional, Any
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.dependencies import get_db
from app.services import scenario_service

router = APIRouter()


class ScenarioRequest(BaseModel):
    type: Literal["demand_spike","supplier_delay","route_closure","rfid_failure","warehouse_fire","truck_breakdown","cyber_attack"]
    warehouse_id: Optional[str] = None
    severity: Literal["low","medium","high","critical"] = "medium"
    duration_hours: float = 4.0
    parameters: dict[str, Any] = {}


@router.post("/inject")
async def inject_scenario(request: ScenarioRequest, db: AsyncSession = Depends(get_db)):
    result = await scenario_service.inject_scenario(
        db, request.type, request.severity, request.warehouse_id, request.duration_hours
    )
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result


@router.get("/active")
async def list_active_scenarios(db: AsyncSession = Depends(get_db)):
    scenarios = await scenario_service.list_active_scenarios(db)
    return {"scenarios": scenarios, "count": len(scenarios)}


@router.post("/{scenario_id}/resolve")
async def resolve_scenario(scenario_id: str, db: AsyncSession = Depends(get_db)):
    result = await scenario_service.resolve_scenario(db, scenario_id)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result
