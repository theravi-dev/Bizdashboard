from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from auth import get_current_user
from business_access import require_owned_business
from database import get_db
from models.uploaded_dataset import UploadedDataset
from models.user import User
from schemas.upload import DatasetCreate


router = APIRouter(prefix="/api/uploads", tags=["Uploads"])


@router.post("/{business_id}", status_code=201)
def save_dataset(
    business_id: int,
    dataset: DatasetCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)
    db.query(UploadedDataset).filter(
        UploadedDataset.business_id == business_id
    ).delete(synchronize_session=False)
    saved = UploadedDataset(
        business_id=business_id,
        file_name=dataset.file_name,
        rows=dataset.rows,
    )
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return {"id": saved.id, "file_name": saved.file_name, "created_at": saved.created_at}


@router.delete("/{business_id}")
def delete_dataset(
    business_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)
    deleted = db.query(UploadedDataset).filter(
        UploadedDataset.business_id == business_id
    ).delete(synchronize_session=False)
    if not deleted:
        raise HTTPException(status_code=404, detail="No uploaded dataset found")
    db.commit()
    return {"message": "Uploaded dataset deleted"}


@router.get("/{business_id}/latest")
def get_latest_dataset(
    business_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)
    saved = db.query(UploadedDataset).filter(
        UploadedDataset.business_id == business_id
    ).order_by(UploadedDataset.created_at.desc(), UploadedDataset.id.desc()).first()
    if saved is None:
        raise HTTPException(status_code=404, detail="No uploaded dataset found")
    return {"id": saved.id, "file_name": saved.file_name, "rows": saved.rows}
