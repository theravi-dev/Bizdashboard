from pydantic import BaseModel, EmailStr, Field


class SignupRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class SettingsUpdate(BaseModel):
    business_id: int
    full_name: str = Field(min_length=1, max_length=150)
    email: EmailStr
    business_name: str = Field(min_length=1, max_length=150)
    business_type: str | None = None
    currency: str | None = Field(default=None, max_length=3)
    country: str | None = Field(default=None, max_length=100)
