from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from auth import get_current_user
from business_access import require_owned_business
from database import get_db
from models.user import User
from models.sale import Sale
from schemas.sale import SaleCreate, SaleUpdate


router = APIRouter(
    prefix="/api/sales",
    tags=["Sales"]
)


# Create Sale
@router.post("/")
def create_sale(
    sale: SaleCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, sale.business_id, user)

    # Calculate total automatically
    total_amount = sale.quantity * sale.unit_price

    new_sale = Sale(
        business_id=sale.business_id,
        product_name=sale.product_name,
        customer_name=sale.customer_name,
        quantity=sale.quantity,
        unit_price=sale.unit_price,
        total_amount=total_amount
    )

    db.add(new_sale)
    db.commit()
    db.refresh(new_sale)

    return {
        "message": "Sale created successfully",
        "sale": {
            "id": new_sale.id,
            "product_name": new_sale.product_name,
            "quantity": new_sale.quantity,
            "total_amount": new_sale.total_amount
        }
    }

#Get All Sales
@router.get("/")
def get_all_sales(
    business_id: int = Query(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)
    return db.query(Sale).filter(Sale.business_id == business_id).all()


#Get Sale by ID
@router.get("/{sale_id}")
def get_sale(
    sale_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    sale = db.query(Sale).filter(Sale.id == sale_id).first()

    if sale is None:
        raise HTTPException(status_code=404, detail="Sale not found")
    require_owned_business(db, sale.business_id, user)
    return sale


# Update Sale
@router.put("/{sale_id}")
def update_sale(
    sale_id: int,
    sale_data: SaleUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):

    sale = db.query(Sale).filter(Sale.id == sale_id).first()

    if not sale:
        raise HTTPException(status_code=404, detail="Sale not found")
    require_owned_business(db, sale.business_id, user)

    sale.product_name = sale_data.product_name
    sale.customer_name = sale_data.customer_name
    sale.quantity = sale_data.quantity
    sale.unit_price = sale_data.unit_price

    # Recalculate total amount
    sale.total_amount = sale.quantity * sale.unit_price

    db.commit()
    db.refresh(sale)

    return {
        "message": "Sale updated successfully",
        "sale": {
            "id": sale.id,
            "product_name": sale.product_name,
            "quantity": sale.quantity,
            "unit_price": sale.unit_price,
            "total_amount": sale.total_amount
        }
    }

# Delete Sale
@router.delete("/{sale_id}")
def delete_sale(
    sale_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):

    sale = db.query(Sale).filter(Sale.id == sale_id).first()

    if not sale:
        raise HTTPException(status_code=404, detail="Sale not found")
    require_owned_business(db, sale.business_id, user)

    db.delete(sale)
    db.commit()

    return {
        "message": "Sale deleted successfully",
        "sale_id": sale_id
    }