from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.core.dependencies import get_db
from app.models.inventory import Inventory
from app.models.product import Product
from app.models.warehouse import Warehouse
from app.schemas.inventory import InventoryListResponse, InventoryItemResponse

router = APIRouter()

@router.get("/", response_model=InventoryListResponse)
async def get_inventory(db: AsyncSession = Depends(get_db)):
    stmt = (
        select(Inventory)
        .options(joinedload(Inventory.product), joinedload(Inventory.warehouse))
    )
    
    result = await db.execute(stmt)
    inventories = result.scalars().all()
    
    items = []
    critical_count = 0
    warning_count = 0
    healthy_count = 0
    total_on_hand = 0
    
    for inv in inventories:
        utilPct = 0
        if inv.safety_stock > 0:
            utilPct = int((inv.quantity_on_hand / inv.safety_stock) * 100)
            
        status = "healthy"
        if utilPct < 50 or inv.quantity_on_hand < inv.safety_stock:
            status = "critical"
            critical_count += 1
        elif utilPct < 80:
            status = "warning"
            warning_count += 1
        else:
            healthy_count += 1
            
        total_on_hand += inv.quantity_on_hand
        
        items.append(
            InventoryItemResponse(
                id=inv.id,
                warehouse=inv.warehouse.name,
                sku=inv.product.sku,
                product=inv.product.name,
                category=inv.product.category,
                onHand=inv.quantity_on_hand,
                reserved=inv.quantity_reserved,
                safetyStock=inv.safety_stock,
                utilPct=utilPct,
                status=status,
            )
        )
        
    # Sort items so critical and warning show up first
    items.sort(key=lambda x: 0 if x.status == "critical" else (1 if x.status == "warning" else 2))

    return InventoryListResponse(
        items=items,
        total=len(items),
        critical_count=critical_count,
        warning_count=warning_count,
        healthy_count=healthy_count,
        total_on_hand=total_on_hand
    )
