"""Warehouse response schemas."""

from datetime import datetime

from pydantic import BaseModel


class WarehouseResponse(BaseModel):
    """Full warehouse detail."""
    id: str
    name: str
    code: str
    type: str
    address: str
    city: str
    state: str
    pincode: str
    country: str
    latitude: float
    longitude: float
    capacity_sqft: int
    current_utilization: float
    zones: int
    status: str
    manager_name: str
    contact_phone: str
    created_at: datetime

    model_config = {"from_attributes": True}


class WarehouseListResponse(BaseModel):
    """List of warehouses."""
    warehouses: list[WarehouseResponse]
    total: int


class WarehouseSummary(BaseModel):
    """Lightweight warehouse summary for dropdowns."""
    id: str
    name: str
    code: str
    city: str
    status: str

    model_config = {"from_attributes": True}
