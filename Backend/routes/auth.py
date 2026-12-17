from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from auth import create_session, get_current_user, hash_password, verify_password
from business_access import require_owned_business
from database import get_db
from models.user import User
from schemas.auth import LoginRequest, SettingsUpdate, SignupRequest


router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def _session_response(db: Session, user: User) -> dict:
    token = create_session(db, user)
    db.commit()
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": user.id, "full_name": user.full_name, "email": user.email},
    }


@router.post("/signup", status_code=201)
def signup(request: SignupRequest, db: Session = Depends(get_db)):
    email = str(request.email).strip().lower()
    if not request.full_name.strip():
        raise HTTPException(status_code=422, detail="Full name cannot be blank")
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    user = User(
        full_name=request.full_name.strip(),
        email=email,
        password_hash=hash_password(request.password),
    )
    db.add(user)
    db.flush()
    result = _session_response(db, user)
    return result


@router.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    email = str(request.email).strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if user is None or not verify_password(request.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    return _session_response(db, user)


@router.put("/settings")
def update_account_settings(
    settings: SettingsUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    business = require_owned_business(db, settings.business_id, user)
    if not settings.full_name.strip() or not settings.business_name.strip():
        raise HTTPException(status_code=422, detail="Name fields cannot be blank")
    email = str(settings.email).strip().lower()
    existing_user = db.query(User).filter(
        User.email == email,
        User.id != user.id,
    ).first()
    if existing_user is not None:
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    user.full_name = settings.full_name.strip()
    user.email = email
    business.owner_name = settings.full_name.strip()
    business.email = email
    business.business_name = settings.business_name.strip()
    business.business_type = settings.business_type
    business.currency = settings.currency
    business.country = settings.country
    db.commit()
    return {
        "user": {"id": user.id, "full_name": user.full_name, "email": user.email},
        "business": {
            "id": business.id,
            "business_name": business.business_name,
            "owner_name": business.owner_name,
            "email": business.email,
            "business_type": business.business_type,
            "currency": business.currency,
            "country": business.country,
        },
    }
