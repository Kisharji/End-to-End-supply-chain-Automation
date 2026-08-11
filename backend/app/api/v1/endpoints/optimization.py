"""Optimization API endpoints."""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.dependencies import get_db
from app.services import optimization_service

router = APIRouter()


@router.get("/inventory")
async def optimize_inventory(db: AsyncSession = Depends(get_db)):
    result = await optimization_service.optimize_inventory_allocation(db)
    return result


@router.get("/routes")
async def optimize_routes(db: AsyncSession = Depends(get_db)):
    result = await optimization_service.optimize_routes_greedy(db)
    return result


@router.get("/suppliers")
async def optimize_suppliers(db: AsyncSession = Depends(get_db)):
    result = await optimization_service.optimize_supplier_selection(db)
    return result


@router.post("/run-all")
async def run_all_optimizations(db: AsyncSession = Depends(get_db)):
    result = await optimization_service.run_all_optimizations(db)
    return result
