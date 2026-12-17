from fastapi import HTTPException
from sqlalchemy.orm import Session

from models.business import Business
from models.user import User


def require_owned_business(db: Session, business_id: int, user: User) -> Business:
    business = db.query(Business).filter(
        Business.id == business_id,
        Business.owner_user_id == user.id,
    ).first()
    if business is None:
        raise HTTPException(status_code=404, detail="Business not found")
    return business
