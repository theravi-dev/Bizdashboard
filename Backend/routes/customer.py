from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from auth import get_current_user
from business_access import require_owned_business
from database import get_db
from models.customer import Customer
from models.user import User
from schemas.customer import CustomerCreate



router = APIRouter(
    prefix="/api/customers",
    tags=["Customers"]
)


# Create Customer
@router.post("/")
def create_customer(
    customer: CustomerCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, customer.business_id, user)

    new_customer = Customer(
        business_id=customer.business_id,
        customer_name=customer.customer_name,
        email=customer.email,
        phone=customer.phone,
        address=customer.address
    )

    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)

    return {
        "message": "Customer created successfully",
        "customer": {
            "id": new_customer.id,
            "customer_name": new_customer.customer_name,
            "business_id": new_customer.business_id
        }
    }

#Get All Customers
@router.get("/")
def get_all_customers(
    business_id: int = Query(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)
    return db.query(Customer).filter(Customer.business_id == business_id).all()


@router.get("/business/{business_id}")
def get_customers_by_business(
    business_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)

    customers = db.query(Customer).filter(
        Customer.business_id == business_id
    ).all()

    return customers



# Get Customer by ID
@router.get("/{customer_id}")
def get_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):

    customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    require_owned_business(db, customer.business_id, user)
    return customer

# Update Customer
@router.put("/{customer_id}")
def update_customer(
    customer_id: int,
    customer: CustomerCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):

    existing_customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if not existing_customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    require_owned_business(db, existing_customer.business_id, user)
    require_owned_business(db, customer.business_id, user)
    existing_customer.business_id = customer.business_id
    existing_customer.customer_name = customer.customer_name
    existing_customer.email = customer.email
    existing_customer.phone = customer.phone
    existing_customer.address = customer.address

    db.commit()
    db.refresh(existing_customer)

    return {
        "message": "Customer updated successfully",
        "customer": existing_customer
    }


# Delete Customer
@router.delete("/{customer_id}")
def delete_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):

    customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    require_owned_business(db, customer.business_id, user)
    db.delete(customer)
    db.commit()

    return {
        "message": "Customer deleted successfully",
        "customer_id": customer_id
    }
