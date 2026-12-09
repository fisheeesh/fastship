from datetime import datetime
from enum import Enum
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from ...database.models import ShipmentStatus, TagName


class BaseShipment(BaseModel):
    content: str = Field(min_length=1, max_length=30)
    weight: float = Field(le=25, ge=1)
    destination: int = Field(ge=1, le=999_999)


class TagRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: TagName
    instruction: str


class ShipmentEventRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    location: int
    status: ShipmentStatus
    description: Optional[str] = None


class ShipmentRead(BaseShipment):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    status: Optional[ShipmentStatus]
    created_at: datetime
    estimated_delivery: Optional[datetime]
    timeline: list[ShipmentEventRead]
    # seller: Seller
    tags: list[TagRead]


class ShipmentCreate(BaseShipment):
    client_contact_email: EmailStr
    client_contact_phone: Optional[str] = Field(default=None, max_length=20)


class ShipmentUpdate(BaseModel):
    location: Optional[int] = Field(default=None, ge=1, le=999_999)
    description: Optional[str] = Field(default=None, max_length=120)
    verification_code: Optional[str] = Field(default=None)
    status: Optional[ShipmentStatus] = Field(default=None)
    estimated_delivery: Optional[datetime] = Field(default=None)


class ShipmentPage(BaseModel):
    items: list[ShipmentRead]
    total: int
    page: int
    page_size: int
    total_pages: int


class ShipmentStats(BaseModel):
    total: int
    placed: int
    in_transit: int
    out_for_delivery: int
    delivered: int
    cancelled: int


class SortOrder(str, Enum):
    asc = "asc"
    desc = "desc"


class ShipmentListParams(BaseModel):
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=10, ge=1, le=100)
    order: SortOrder = SortOrder.desc
    status: Optional[ShipmentStatus] = None
