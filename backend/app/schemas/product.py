"""Product response schemas."""

from datetime import datetime

from pydantic import BaseModel


class ProductResponse(BaseModel):
    """Full product detail."""
    id: str
    sku: str
    name: str
    description: str
    category: str
    subcategory: str
    brand: str
    unit_price: float
    cost_price: float
    weight_kg: float
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ProductListResponse(BaseModel):
    """List of products."""
    products: list[ProductResponse]
    total: int
