from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from auth import get_current_user
from business_access import require_owned_business
from database import get_db
from models.sale import Sale
from models.user import User

router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"]
)

@router.get("/{business_id}")
def get_dashboard_summary(
    business_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)

    # Get all sales for this business
    sales = db.query(Sale).filter(
        Sale.business_id == business_id
    )

    # Calculate Total Revenue
    total_revenue = db.query(
        func.sum(Sale.total_amount)
    ).filter(
        Sale.business_id == business_id
    ).scalar() or 0

    # Calculate Total Orders
    total_orders = sales.count()

    # Calculate Total Products Sold
    total_products_sold = db.query(
        func.sum(Sale.quantity)
    ).filter(
        Sale.business_id == business_id
    ).scalar() or 0

    # Calculate Average Order Value
    average_order_value = (
        total_revenue / total_orders
        if total_orders > 0
        else 0
    )

    return {
        "business_id": business_id,
        "total_revenue": total_revenue,
        "total_orders": total_orders,
        "total_products_sold": total_products_sold,
        "average_order_value": average_order_value
    }