from sqlalchemy.ext.asyncio import AsyncSession

from ..api.schemas.seller import SellerCreate, SellerUpdate
from ..core.exceptions import NothingToUpdate
from ..database.models import Seller
from .user import UserService


class SellerService(UserService[Seller]):
    def __init__(self, session: AsyncSession):
        super().__init__(Seller, session)

    async def add(self, seller_create: SellerCreate) -> Seller:
        return await self._add_user(
            seller_create.model_dump(),
            "seller",
        )  # type: ignore

    async def login(self, email: str, password: str) -> str:
        return await self._login(email, password)

    async def update(self, seller: Seller, seller_update: SellerUpdate) -> Seller:
        update = seller_update.model_dump(exclude_none=True)

        if not update:
            raise NothingToUpdate("No data provided to update.")

        return await self._update(seller.sqlmodel_update(update))  # type: ignore
