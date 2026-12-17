import logging

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# Database
from database import Base, engine, migrate_existing_schema, test_database_connection

# Models
from models.business import Business
from models.customer import Customer
from models.product import Product
from models.sale import Sale
from models.user import User
from models.auth_session import AuthSession
from models.uploaded_dataset import UploadedDataset

# Routes
from routes.business import router as business_router
from routes.sale import router as sale_router
from routes.customer import router as customer_router
from routes.product import router as product_router
from routes.dashboard import router as dashboard_router
from routes.analytics import router as analytics_router
from routes.customer_analytics import router as customer_analytics_router
from routes.auth import router as auth_router
from routes.upload import router as upload_router


# Importing these model classes registers their tables with Base.metadata.
_REGISTERED_MODELS = (Business, Customer, Product, Sale, User, AuthSession, UploadedDataset)

logger = logging.getLogger(__name__)


app = FastAPI(
    title="BizDashboard API",
    description="Backend API for BizDashboard",
    version="1.0.0"
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API Routers
app.include_router(business_router)
app.include_router(sale_router)
app.include_router(customer_router)
app.include_router(product_router)
app.include_router(dashboard_router)
app.include_router(analytics_router)
app.include_router(customer_analytics_router)
app.include_router(auth_router)
app.include_router(upload_router)


# Home API
@app.get("/")
def home():
    return {
        "message": "BizDashboard Backend is running!",
        "status": "success"
    }


# Backend Health Check
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "BizDashboard API"
    }


# Database Health Check
@app.get("/api/health/database")
def database_health_check():
    try:
        test_database_connection()
        return {
            "status": "connected",
            "database": "bizdashboard",
            "message": "PostgreSQL connection successful"
        }
    except Exception as exc:
        logger.exception("Database health check failed")
        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        ) from exc


# Create Database Tables
Base.metadata.create_all(
    bind=engine,
    tables=[model.__table__ for model in _REGISTERED_MODELS],
)
migrate_existing_schema()
