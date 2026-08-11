from pydantic import BaseModel

class InventoryItemResponse(BaseModel):
    id: str
    warehouse: str
    sku: str
    product: str
    category: str
    onHand: int
    reserved: int
    safetyStock: int
    utilPct: int
    status: str

    class Config:
        from_attributes = True

class InventoryListResponse(BaseModel):
    items: list[InventoryItemResponse]
    total: int
    critical_count: int
    warning_count: int
    healthy_count: int
    total_on_hand: int
