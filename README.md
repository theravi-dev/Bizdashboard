# BizDashboard

BizDashboard is a smart business analytics and management system for tracking sales,
customers, products, businesses, and uploaded CSV/Excel datasets.

## Features

- Business profile management
- Sales entry and sales analytics
- Customer and repeat-customer analytics
- Product management
- Dashboard summaries and insights
- CSV and Excel upload support
- Account signup, login, settings, and bearer-token authentication
- PostgreSQL persistence with SQLAlchemy

## Technology Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Python, FastAPI
- Database: PostgreSQL
- ORM: SQLAlchemy
- Spreadsheet support: SheetJS in the browser

## Project Structure

- `Frontend/` - static browser interface
- `Backend/main.py` - FastAPI application entry point
- `Backend/database.py` - PostgreSQL engine and database setup
- `Backend/models/` - SQLAlchemy models
- `Backend/schemas/` - Pydantic request and response models
- `Backend/routes/` - authentication, business, sales, customer, product, analytics, and upload routes
- `Backend/tests/` - backend API contract tests

## Prerequisites

- Python 3.10 or newer
- PostgreSQL
- A modern web browser

## Backend Setup

1. Create and activate a virtual environment inside `Backend`:

   ```powershell
   cd Backend
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

2. Install dependencies:

   ```powershell
   python -m pip install -r requirements.txt
   ```

3. Copy the environment template and configure a local PostgreSQL database:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Edit `Backend/.env` and replace the placeholder `DATABASE_URL` with your database credentials.
   Never commit `.env`.

5. Start the API:

   ```powershell
   python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
   ```

The API documentation is available at `http://127.0.0.1:8000/docs`.

## Frontend Setup

Serve the frontend from the project directory:

```powershell
cd Frontend
python -m http.server 5500
```

Open `http://127.0.0.1:5500/login.html` or `http://127.0.0.1:5500/index.html`.
The frontend API base URL is configured in `Frontend/api.js`.

## Run Backend Tests

```powershell
cd Backend
python -m unittest discover -s tests
```
