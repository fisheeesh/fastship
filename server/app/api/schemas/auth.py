from pydantic import BaseModel, EmailStr, Field


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class Message(BaseModel):
    detail: str


class ContactRequest(BaseModel):
    first_name: str = Field(min_length=1, max_length=60)
    last_name: str = Field(default="", max_length=60)
    email: EmailStr
    phone: str = Field(default="", max_length=20)
    message: str = Field(min_length=10, max_length=2000)
