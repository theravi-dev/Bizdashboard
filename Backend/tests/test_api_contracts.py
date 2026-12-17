import unittest

from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy import create_engine, event
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from auth import get_current_user, verify_password
from database import Base
from models.business import Business
from models.customer import Customer
from models.product import Product
from models.sale import Sale
from models.user import User
from routes.auth import login, signup, update_account_settings
from routes.business import create_business, get_business
from routes.customer import get_all_customers, get_customer
from routes.product import get_all_products
from routes.sale import get_all_sales, get_sale
from schemas.auth import LoginRequest, SettingsUpdate, SignupRequest
from schemas.business import BusinessCreate
from schemas.upload import DatasetCreate
from routes.upload import delete_dataset, get_latest_dataset, save_dataset


class APIContractTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        event.listen(
            self.engine,
            "connect",
            lambda connection, _: connection.execute("PRAGMA foreign_keys=ON"),
        )
        Base.metadata.create_all(self.engine)
        self.db = Session(self.engine)

    def tearDown(self):
        self.db.close()
        Base.metadata.drop_all(self.engine)
        self.engine.dispose()

    def create_user_and_business(self, email):
        response = signup(
            SignupRequest(full_name=email.split("@")[0], email=email, password="secure-pass-123"),
            self.db,
        )
        user = self.db.query(User).filter(User.email == email).one()
        business_response = create_business(
            BusinessCreate(business_name="Test shop", owner_name=user.full_name),
            self.db,
            user,
        )
        return user, response["access_token"], business_response["business"]["id"]

    def test_authentication_hashes_password_and_issues_valid_session(self):
        response = signup(
            SignupRequest(full_name="Ravi", email="ravi@example.com", password="secure-pass-123"),
            self.db,
        )
        user = self.db.query(User).filter(User.email == "ravi@example.com").one()
        self.assertNotEqual(user.password_hash, "secure-pass-123")
        self.assertTrue(verify_password("secure-pass-123", user.password_hash))
        login_response = login(
            LoginRequest(email="RAVI@example.com", password="secure-pass-123"),
            self.db,
        )
        self.assertEqual(login_response["user"]["id"], user.id)
        with self.assertRaises(HTTPException) as bad_password:
            login(
                LoginRequest(email="ravi@example.com", password="incorrect-password"),
                self.db,
            )
        self.assertEqual(bad_password.exception.status_code, 401)
        authenticated = get_current_user(
            HTTPAuthorizationCredentials(
                scheme="Bearer",
                credentials=response["access_token"],
            ),
            self.db,
        )
        self.assertEqual(authenticated.id, user.id)
        with self.assertRaises(HTTPException) as duplicate:
            signup(
                SignupRequest(full_name="Ravi", email="RAVI@example.com", password="secure-pass-123"),
                self.db,
            )
        self.assertEqual(duplicate.exception.status_code, 409)

    def test_collections_are_scoped_to_the_authenticated_business(self):
        owner, _, business_id = self.create_user_and_business("owner@example.com")
        other_owner, _, other_business_id = self.create_user_and_business("other@example.com")
        self.db.add_all([
            Sale(
                business_id=business_id,
                product_name="Owner item",
                quantity=1,
                unit_price=10,
                total_amount=10,
            ),
            Sale(
                business_id=other_business_id,
                product_name="Other item",
                quantity=1,
                unit_price=20,
                total_amount=20,
            ),
            Product(
                business_id=business_id,
                product_name="Owner item",
                price=10,
            ),
            Product(
                business_id=other_business_id,
                product_name="Other item",
                price=20,
            ),
            Customer(
                business_id=business_id,
                customer_name="Owner customer",
            ),
            Customer(
                business_id=other_business_id,
                customer_name="Other customer",
            ),
        ])
        self.db.commit()

        self.assertEqual(len(get_all_sales(business_id, self.db, owner)), 1)
        self.assertEqual(len(get_all_products(business_id, self.db, owner)), 1)
        self.assertEqual(len(get_all_customers(business_id, self.db, owner)), 1)
        with self.assertRaises(HTTPException) as cross_business:
            get_all_sales(other_business_id, self.db, owner)
        self.assertEqual(cross_business.exception.status_code, 404)
        self.assertNotEqual(owner.id, other_owner.id)

    def test_missing_sale_is_a_real_404(self):
        owner, _, business_id = self.create_user_and_business("owner@example.com")
        with self.assertRaises(HTTPException) as missing:
            get_sale(999, self.db, owner)
        self.assertEqual(missing.exception.status_code, 404)
        self.assertIsNotNone(self.db.query(Business).filter(Business.id == business_id).first())

    def test_missing_business_and_customer_are_real_404s(self):
        owner, _, _ = self.create_user_and_business("owner@example.com")
        with self.assertRaises(HTTPException) as missing_business:
            get_business(999, self.db, owner)
        with self.assertRaises(HTTPException) as missing_customer:
            get_customer(999, self.db, owner)
        self.assertEqual(missing_business.exception.status_code, 404)
        self.assertEqual(missing_customer.exception.status_code, 404)

    def test_account_and_business_settings_are_persisted_together(self):
        owner, _, business_id = self.create_user_and_business("owner@example.com")
        result = update_account_settings(
            SettingsUpdate(
                business_id=business_id,
                full_name="Updated Owner",
                email="updated@example.com",
                business_name="Updated Shop",
                business_type="Retail",
                currency="USD",
                country="USA",
            ),
            self.db,
            owner,
        )
        self.assertEqual(result["user"]["email"], "updated@example.com")
        self.assertEqual(result["business"]["business_name"], "Updated Shop")
        self.assertEqual(result["business"]["country"], "USA")

    def test_upload_dataset_is_saved_and_retrievable_only_by_its_owner(self):
        owner, _, business_id = self.create_user_and_business("owner@example.com")
        other_owner, _, _ = self.create_user_and_business("other@example.com")
        dataset = DatasetCreate(file_name="sales.csv", rows=[["product", "total"], ["Widget", 42]])
        saved = save_dataset(business_id, dataset, self.db, owner)
        retrieved = get_latest_dataset(business_id, self.db, owner)
        self.assertEqual(retrieved["id"], saved["id"])
        self.assertEqual(retrieved["rows"], dataset.rows)
        with self.assertRaises(HTTPException) as not_owner:
            get_latest_dataset(business_id, self.db, other_owner)
        self.assertEqual(not_owner.exception.status_code, 404)
        delete_dataset(business_id, self.db, owner)
        with self.assertRaises(HTTPException) as removed:
            get_latest_dataset(business_id, self.db, owner)
        self.assertEqual(removed.exception.status_code, 404)

    def test_customer_business_id_has_a_database_foreign_key(self):
        self.db.add(Customer(business_id=999, customer_name="Orphan"))
        with self.assertRaises(IntegrityError):
            self.db.commit()


if __name__ == "__main__":
    unittest.main()
