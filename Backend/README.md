# BizDashboard API

The backend expects `DATABASE_URL` in `Backend/.env`. Start it from this directory with:

```powershell
..\.venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The static frontend calls `http://127.0.0.1:8000/api`. Accounts use `POST /api/auth/signup`
and `POST /api/auth/login`; both return a bearer token. Business, sales, product, customer,
analytics, and upload endpoints require that token and business records are restricted to
the authenticated business owner. The root sales/products/customers list endpoints require
a `business_id` query parameter.

Business profiles and uploaded CSV/XLS/XLSX row data are stored in the database. Existing
PostgreSQL databases are upgraded at startup to add the new business fields and customer
foreign key. If existing customers reference missing businesses, startup logs the count and
adds the foreign key as `NOT VALID`: new writes are still checked, while legacy rows remain
untouched until an administrator repairs them and validates the constraint.
Businesses created before account ownership was added remain unassigned and are not exposed
through the authenticated API; an administrator must verify and assign their owners before
those records can be used.

Run the focused backend checks from this directory with:

```powershell
python -m unittest discover -s tests
```
