from pydantic import BaseModel
from typing import Optional


class CustomerCreate(BaseModel):
    business_id: int
    customer_name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None