from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from auth import get_current_user
from business_access import require_owned_business
from database import get_db
from models.sale import Sale
from models.user import User


router = APIRouter(
    prefix="/api/analytics",
    tags=["Analytics"]
)


# Sales Analytics
@router.get("/sales/{business_id}")
def sales_analytics(
    business_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)

    # Total Revenue
    total_revenue = db.query(
        func.sum(Sale.total_amount)
    ).filter(
        Sale.business_id == business_id
    ).scalar() or 0

    # Total Orders
    total_orders = db.query(Sale).filter(
        Sale.business_id == business_id
    ).count()

    # Total Products Sold
    total_products_sold = db.query(
        func.sum(Sale.quantity)
    ).filter(
        Sale.business_id == business_id
    ).scalar() or 0

    # Product-wise analytics
    product_sales = db.query(
        Sale.product_name,
        func.sum(Sale.quantity).label("total_quantity"),
        func.sum(Sale.total_amount).label("total_revenue")
    ).filter(
        Sale.business_id == business_id
    ).group_by(
        Sale.product_name
    ).all()

    # Convert query results into JSON format
    products = []

    for product in product_sales:
        products.append({
            "product_name": product.product_name,
            "total_quantity": product.total_quantity,
            "total_revenue": product.total_revenue
        })

    return {
        "business_id": business_id,
        "total_revenue": total_revenue,
        "total_orders": total_orders,
        "total_products_sold": total_products_sold,
        "products": products
    }