
import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

# Load .env from the same folder as database.py
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path, override=True)

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        f"DATABASE_URL is missing. Check this file: {env_path}"
    )

engine = create_engine(DATABASE_URL, pool_pre_ping=True)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()
logger = logging.getLogger(__name__)


def test_database_connection():
    with engine.connect() as connection:
        result = connection.execute(text("SELECT version()"))
        return result.scalar()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def migrate_existing_schema():
    """Add the columns and constraint introduced after the initial schema."""
    inspector = inspect(engine)
    if "businesses" not in inspector.get_table_names():
        return

    business_columns = {column["name"] for column in inspector.get_columns("businesses")}
    additions = {
        "owner_user_id": "INTEGER REFERENCES users(id)",
        "country": "VARCHAR(100)",
        "city": "VARCHAR(100)",
        "state": "VARCHAR(100)",
        "pincode": "VARCHAR(20)",
        "currency": "VARCHAR(3)",
        "financial_year": "VARCHAR(20)",
    }
    with engine.begin() as connection:
        for column_name, column_type in additions.items():
            if column_name not in business_columns:
                connection.exec_driver_sql(
                    f"ALTER TABLE businesses ADD COLUMN {column_name} {column_type}"
                )

        if engine.dialect.name == "postgresql" and "customers" in inspector.get_table_names():
            customer_foreign_keys = inspector.get_foreign_keys("customers")
            has_business_foreign_key = any(
                foreign_key.get("constrained_columns") == ["business_id"]
                and foreign_key.get("referred_table") == "businesses"
                for foreign_key in customer_foreign_keys
            )
            if not has_business_foreign_key:
                orphan_count = connection.execute(text(
                    "SELECT COUNT(*) FROM customers c "
                    "LEFT JOIN businesses b ON b.id = c.business_id "
                    "WHERE b.id IS NULL"
                )).scalar_one()
                if orphan_count:
                    logger.warning(
                        "%s existing customer row(s) reference missing businesses; "
                        "the foreign key will enforce new writes but remain unvalidated "
                        "until those rows are repaired",
                        orphan_count,
                    )
                validation_clause = "" if not orphan_count else " NOT VALID"
                connection.exec_driver_sql(
                    "ALTER TABLE customers ADD CONSTRAINT "
                    "fk_customers_business_id_businesses "
                    "FOREIGN KEY (business_id) REFERENCES businesses(id) "
                    f"ON DELETE CASCADE{validation_clause}"
                )