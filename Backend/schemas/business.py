from pydantic import BaseModel, EmailStr
from typing import Optional

class BusinessCreate(BaseModel):
    business_name: str
    owner_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    business_type: Optional[str] = None
    address: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    currency: Optional[str] = None
    financial_year: Optional[str] = None

class BusinessUpdate(BaseModel):
    business_name: Optional[str] = None
    owner_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    business_type: Optional[str] = None
    address: Optional[str] = None 
    country: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    currency: Optional[str] = None
    financial_year: Optional[str] = None