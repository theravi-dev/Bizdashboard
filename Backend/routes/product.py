
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from auth import get_current_user
from business_access import require_owned_business
from database import get_db
from models.product import Product
from models.user import User
from schemas.product import ProductCreate


router = APIRouter(
    prefix="/api/products",
    tags=["Products"]
)


# Create Product
@router.post("/")
def create_product(
    product: ProductCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, product.business_id, user)
    new_product = Product(
        business_id=product.business_id,
        product_name=product.product_name,
        category=product.category,
        price=product.price,
        stock_quantity=product.stock_quantity,
        description=product.description
    )

    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    return {
        "message": "Product created successfully",
        "product": new_product
    }


# Get All Products
@router.get("/")
def get_all_products(
    business_id: int = Query(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)
    return db.query(Product).filter(Product.business_id == business_id).all()


# Get Products by Business
@router.get("/business/{business_id}")
def get_products_by_business(
    business_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_owned_business(db, business_id, user)
    return db.query(Product).filter(
        Product.business_id == business_id
    ).all()


# Get Product by ID
@router.get("/{product_id}")
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    require_owned_business(db, product.business_id, user)
    return product


# Update Product
@router.put("/{product_id}")
def update_product(
    product_id: int,
    product: ProductCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    existing_product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not existing_product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    require_owned_business(db, existing_product.business_id, user)
    require_owned_business(db, product.business_id, user)
    existing_product.business_id = product.business_id
    existing_product.product_name = product.product_name
    existing_product.category = product.category
    existing_product.price = product.price
    existing_product.stock_quantity = product.stock_quantity
    existing_product.description = product.description

    db.commit()
    db.refresh(existing_product)

    return {
        "message": "Product updated successfully",
        "product": existing_product
    }


# Delete Product
@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    require_owned_business(db, product.business_id, user)
    db.delete(product)
    db.commit()

    return {
        "message": "Product deleted successfully",
        "product_id": product_id
    }
