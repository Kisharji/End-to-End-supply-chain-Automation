"""AI Agent API endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.dependencies import get_db, get_current_active_user
from app.models.user import User
from app.services import agent_service

router = APIRouter()


@router.get("/status")
async def get_agent_statuses(db: AsyncSession = Depends(get_db)):
    statuses = await agent_service.get_agent_statuses(db)
    return {"agents": statuses, "count": len(statuses)}


@router.post("/run")
async def run_all_agents(db: AsyncSession = Depends(get_db)):
    result = await agent_service.run_all_agents(db)
    return result


@router.get("/inventory")
async def analyze_inventory(db: AsyncSession = Depends(get_db)):
    result = await agent_service.analyze_inventory(db)
    return {"analysis": result, "count": len(result), "agent": "inventory_agent"}


@router.get("/demand")
async def analyze_demand(db: AsyncSession = Depends(get_db)):
    result = await agent_service.analyze_demand(db)
    return {"analysis": result, "agent": "demand_agent"}


@router.get("/suppliers")
async def analyze_suppliers(db: AsyncSession = Depends(get_db)):
    result = await agent_service.analyze_suppliers(db)
    return {"analysis": result, "count": len(result), "agent": "supplier_agent"}


@router.get("/recommendations")
async def get_recommendations(limit: int = 50, db: AsyncSession = Depends(get_db)):
    recs = await agent_service.get_recommendations(db, limit)
    return {"recommendations": recs, "count": len(recs)}


@router.post("/recommendations/{rec_id}/approve")
async def approve_recommendation(
    rec_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    result = await agent_service.decide_recommendation(db, rec_id, "approved", current_user.email)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@router.post("/recommendations/{rec_id}/reject")
async def reject_recommendation(
    rec_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    result = await agent_service.decide_recommendation(db, rec_id, "rejected", current_user.email)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result
