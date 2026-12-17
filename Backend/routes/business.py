from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from auth import get_current_user
from business_access import require_owned_business
from database import get_db
from models.business import Business
from models.user import User
from schemas.business import BusinessCreate, BusinessUpdate


router = APIRouter(prefix="/api/business", tags=["Business"])


def _business_data(business: Business) -> dict:
    return {
        "id": business.id,
        "business_name": business.business_name,
        "owner_name": business.owner_name,
        "email": business.email,
        "phone": business.phone,
        "business_type": business.business_type,
        "address": business.address,
        "country": business.country,
        "city": business.city,
        "state": business.state,
        "pincode": business.pincode,
        "currency": business.currency,
        "financial_year": business.financial_year,
    }


@router.post("/", status_code=201)
def create_business(
    business: BusinessCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    new_business = Business(
        owner_user_id=user.id,
        **business.model_dump(),
    )
    db.add(new_business)
    db.commit()
    db.refresh(new_business)
    return {"message": "Business created successfully", "business": _business_data(new_business)}


@router.get("/")
def get_my_businesses(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    businesses = db.query(Business).filter(Business.owner_user_id == user.id).all()
    return [_business_data(business) for business in businesses]


@router.get("/{business_id}")
def get_business(
    business_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return _business_data(require_owned_business(db, business_id, user))


@router.put("/{business_id}")
def update_business(
    business_id: int,
    business_data: BusinessUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    business = require_owned_business(db, business_id, user)
    for key, value in business_data.model_dump(exclude_unset=True).items():
        setattr(business, key, value)
    db.commit()
    db.refresh(business)
    return {"message": "Business updated successfully", "business": _business_data(business)}


@router.delete("/{business_id}")
def delete_business(
    business_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    business = require_owned_business(db, business_id, user)
    db.delete(business)
    db.commit()
    return {"message": "Business deleted successfully", "business_id": business_id}
