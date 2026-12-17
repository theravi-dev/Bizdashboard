from pydantic import BaseModel
from typing import Optional


class ProductCreate(BaseModel):
    business_id: int
    product_name: str
    category: Optional[str] = None
    price: float
    stock_quantity: int = 0
    description: Optional[str] = None


class ProductResponse(BaseModel):
    id: int
    business_id: int
    product_name: str
    category: Optional[str] = None
    price: float
    stock_quantity: int
    description: Optional[str] = None

    class Config:
        from_attributes = True