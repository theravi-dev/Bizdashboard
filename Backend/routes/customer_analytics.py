from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from auth import get_current_user
from business_access import require_owned_business
from database import get_db
from models.customer import Customer
from models.sale import Sale
from models.user import User


router = APIRouter(
    prefix="/api/customer-analytics",
    tags=["Customer Analytics"]
)


# Get Customer Analytics
@router.get("/{business_id}")
def get_customer_analytics(
    business_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)

    # Total Customers
    total_customers = db.query(Customer).filter(
        Customer.business_id == business_id
    ).count()

    # Total Sales
    total_sales = db.query(Sale).filter(
        Sale.business_id == business_id
    ).count()

    return {
        "business_id": business_id,
        "total_customers": total_customers,
        "total_sales": total_sales
    }



# Top Customers by Total Spending
@router.get("/{business_id}/top-customers")
def get_top_customers(
    business_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)

    top_customers = db.query(
        Sale.customer_name,
        func.sum(Sale.total_amount).label("total_spent"),
        func.count(Sale.id).label("total_orders")
    ).filter(
        Sale.business_id == business_id,
        Sale.customer_name.isnot(None)
    ).group_by(
        Sale.customer_name
    ).order_by(
        func.sum(Sale.total_amount).desc()
    ).limit(5).all()

    return [
        {
            "customer_name": customer.customer_name,
            "total_spent": customer.total_spent,
            "total_orders": customer.total_orders
        }
        for customer in top_customers
    ]

# Get Repeat Customers
@router.get("/{business_id}/repeat-customers")
def get_repeat_customers(
    business_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)

    repeat_customers = db.query(
        Sale.customer_name,
        func.count(Sale.id).label("total_orders"),
        func.sum(Sale.total_amount).label("total_spent")
    ).filter(
        Sale.business_id == business_id,
        Sale.customer_name.isnot(None)
    ).group_by(
        Sale.customer_name
    ).having(
        func.count(Sale.id) > 1
    ).all()

    return [
        {
            "customer_name": customer.customer_name,
            "total_orders": customer.total_orders,
            "total_spent": customer.total_spent
        }
        for customer in repeat_customers
    ]