# BizDashboard Project Overview

BizDashboard is a web-based business analytics and management system built with
a static HTML, CSS, and JavaScript frontend and a Python FastAPI backend.

## Main Areas

- Authentication and account settings
- Business profile management
- Sales and sales analytics
- Customer and customer analytics
- Product management
- Dashboard summaries
- CSV and Excel dataset uploads

## Runtime Data Flow

1. The browser loads the static files from `Frontend/`.
2. JavaScript calls the REST API exposed by `Backend/main.py`.
3. FastAPI validates requests with Pydantic schemas.
4. SQLAlchemy reads and writes PostgreSQL data through `Backend/database.py`.
5. Authenticated routes use bearer tokens and business ownership checks.

## API Documentation

When the backend is running, interactive API documentation is available at:

- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`
