from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class BaseDeliveryPartner(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str = Field(min_length=1, max_length=60)
    email: EmailStr
    servicable_zip_codes: list[int] = Field(min_length=1)
    max_handling_capacity: int = Field(ge=1, le=1000)


class DeliveryPartnerRead(BaseDeliveryPartner):
    pass


class DeliveryPartnerCreate(BaseDeliveryPartner):
    password: str = Field(min_length=8, max_length=72)


class DeliveryPartnerUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=60)
    servicable_zip_codes: Optional[list[int]] = Field(default=None, min_length=1)
    max_handling_capacity: Optional[int] = Field(default=None, ge=1, le=1000)
