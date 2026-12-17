from pydantic import BaseModel
from typing import Optional


class SaleCreate(BaseModel):
    business_id: int
    product_name: str
    customer_name: Optional[str] = None
    quantity: int
    unit_price: float


class SaleUpdate(BaseModel):
    product_name:str
    customer_name:Optional[str]=None
    quantity:int
    unit_price:float

