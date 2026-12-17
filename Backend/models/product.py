from sqlalchemy import Column, Integer, String, Float, ForeignKey
from database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)

    business_id = Column(
        Integer,
        ForeignKey("businesses.id"),
        nullable=False
    )

    product_name = Column(String(150), nullable=False)

    category = Column(String(100), nullable=True)

    price = Column(Float, nullable=False)

    stock_quantity = Column(Integer, default=0)

    description = Column(String(500), nullable=True)