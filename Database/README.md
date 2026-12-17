# PostgreSQL Database

BizDashboard uses PostgreSQL with SQLAlchemy ORM.

The database connection is configured in `Backend/.env` with a `DATABASE_URL`
environment variable. Use `Backend/.env.example` as the configuration template.

SQLAlchemy models are located in `Backend/models/`. Application startup creates
the registered model tables and runs the existing-schema migration in
`Backend/database.py`.

Do not commit database dumps, credentials, or local PostgreSQL data files.
