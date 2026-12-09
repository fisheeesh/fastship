from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class BaseSeller(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str = Field(min_length=1, max_length=60)
    email: EmailStr
    address: str = Field(min_length=1, max_length=120)
    zip_code: int = Field(ge=1, le=999_999)


class SellerRead(BaseSeller):
    pass


class SellerCreate(BaseSeller):
    password: str = Field(min_length=8, max_length=72)


class SellerUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=60)
    address: Optional[str] = Field(default=None, min_length=1, max_length=120)
    zip_code: Optional[int] = Field(default=None, ge=1, le=999_999)
