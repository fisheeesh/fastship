from datetime import timedelta
from math import ceil
import re
from uuid import UUID

from sqlalchemy import String, and_, cast, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import (
    ClientNotAuthorized,
    EntityAlreadyExists,
    EntityNotFound,
    FastShipException,
    InvalidStatusChange,
    InvalidToken,
    NothingToUpdate,
)

from ..api.schemas.shipment import (
    ShipmentCreate,
    ShipmentListParams,
    ShipmentUpdate,
    SortOrder,
)
from ..database.models import (
    DeliveryPartner,
    Review,
    Seller,
    Shipment,
    ShipmentEvent,
    ShipmentStatus,
    TagName,
)
from ..database.redis import (
    delete_shipment_verification_code,
    get_shipment_verification_code,
)
from ..utils import REVIEW_SALT, decode_url_safe_token, to_naive_utc, utc_now
from .base import BaseService
from .delivery_partner import DeliveryPartnerService
from .shipment_event import ShipmentEventService

PARTNER_STATUSES = {
    ShipmentStatus.in_transit,
    ShipmentStatus.out_for_delivery,
    ShipmentStatus.delivered,
}

Owner = Seller | DeliveryPartner


class ShipmentService(BaseService[Shipment]):
    def __init__(
        self,
        session: AsyncSession,
        partner_service: DeliveryPartnerService,
        event_service: ShipmentEventService,
    ):
        super().__init__(Shipment, session)
        self.partner_service = partner_service
        self.event_service = event_service

    async def get(self, id: UUID) -> Shipment:
        shipment = await self._get(id)

        if shipment is None:
            raise EntityNotFound("Shipment not found.")

        return shipment

    async def get_by_tracking_code(self, code: str) -> Shipment:
        suffix = code.strip().lower().removeprefix("fs-").removeprefix("fs")
        if not re.fullmatch(r"[0-9a-f]{8}", suffix):
            raise EntityNotFound("Shipment not found.")

        shipment = await self.session.scalar(
            select(Shipment)
            .where(func.lower(cast(Shipment.id, String)).like(f"%{suffix}"))
            .order_by(Shipment.created_at.desc())
            .limit(1)
        )
        if shipment is None:
            raise EntityNotFound("Shipment not found.")

        return shipment

    async def _get_owned_by_seller(self, id: UUID, seller: Seller) -> Shipment:
        shipment = await self.get(id)

        if shipment.seller_id != seller.id:
            raise ClientNotAuthorized("This shipment belongs to another seller.")

        return shipment


    @staticmethod
    def _owned_by(owner: Owner):
        if isinstance(owner, Seller):
            return Shipment.seller_id == owner.id
        return Shipment.delivery_partner_id == owner.id

    @staticmethod
    def _latest_events():
        latest = (
            select(
                ShipmentEvent.shipment_id,
                func.max(ShipmentEvent.created_at).label("latest_at"),
            )
            .group_by(ShipmentEvent.shipment_id)  # type: ignore
            .subquery()
        )
        return select(ShipmentEvent.shipment_id, ShipmentEvent.status).join(
            latest,
            and_(
                ShipmentEvent.shipment_id == latest.c.shipment_id,
                ShipmentEvent.created_at == latest.c.latest_at,  # type: ignore
            ),
        )

    async def list_for(self, owner: Owner, params: ShipmentListParams) -> dict:
        query = select(Shipment).where(self._owned_by(owner))

        if params.status is not None:
            current = self._latest_events().subquery()
            query = query.join(current, current.c.shipment_id == Shipment.id).where(
                current.c.status == params.status
            )

        total = await self.session.scalar(
            select(func.count()).select_from(query.subquery())
        ) or 0

        order_column = Shipment.created_at  # type: ignore
        result = await self.session.scalars(
            query.order_by(
                order_column.asc() if params.order == SortOrder.asc else order_column.desc()
            )
            .limit(params.page_size)
            .offset((params.page - 1) * params.page_size)
        )

        return {
            "items": result.all(),
            "total": total,
            "page": params.page,
            "page_size": params.page_size,
            "total_pages": ceil(total / params.page_size),
        }

    async def stats_for(self, owner: Owner) -> dict:
        current = self._latest_events().subquery()
        rows = await self.session.execute(
            select(current.c.status, func.count())
            .select_from(current)
            .join(Shipment, Shipment.id == current.c.shipment_id)
            .where(self._owned_by(owner))
            .group_by(current.c.status)
        )

        stats = {status.value: 0 for status in ShipmentStatus}
        for status, count in rows.all():
            stats[ShipmentStatus(status).value] = count

        stats["total"] = sum(stats.values())
        return stats


    async def add(self, shipment_create: ShipmentCreate, seller: Seller) -> Shipment:
        new_shipment = Shipment(
            **shipment_create.model_dump(),
            estimated_delivery=utc_now() + timedelta(days=3),
            seller_id=seller.id,
        )
        # * Assign delivery partner to the shipment
        partner = await self.partner_service.assign_shipment(new_shipment)
        # * Add the delivery partner foregin key
        new_shipment.delivery_partner_id = partner.id

        shipment = await self._add(new_shipment)

        event = await self.event_service.add(
            shipment=shipment,
            location=seller.zip_code,
            status=ShipmentStatus.placed,
            description=f"assigned to {partner.name}.",
        )

        shipment.timeline.append(event)

        return shipment

    async def update(
        self,
        id: UUID,
        shipment_update: ShipmentUpdate,
        partner: DeliveryPartner,
    ) -> Shipment:
        # ? Validate logged in partner with assigned partner
        # ? on the shipment with given id
        shipment = await self.get(id)

        if shipment.delivery_partner_id != partner.id:
            raise ClientNotAuthorized("This shipment is assigned to another partner.")

        if shipment.status == ShipmentStatus.delivered:
            raise InvalidStatusChange("This shipment is already delivered.")

        if shipment.status == ShipmentStatus.cancelled:
            raise InvalidStatusChange("This shipment was cancelled by the seller.")

        new_status = shipment_update.status

        if new_status is not None and new_status not in PARTNER_STATUSES:
            raise InvalidStatusChange(
                f"A delivery partner cannot set the status to '{new_status.value}'."
            )

        if new_status == ShipmentStatus.delivered:
            if shipment.status != ShipmentStatus.out_for_delivery:
                raise InvalidStatusChange(
                    "Mark the shipment out for delivery before delivering it."
                )

            # ? Verify that the clinet is actaul client or not
            code = await get_shipment_verification_code(shipment.id)
            if code is None or code != (shipment_update.verification_code or "").strip():
                raise FastShipException("The verification code is incorrect.")

        # ? Make sure to exclude none fields
        event_fields = shipment_update.model_dump(
            exclude_none=True,
            include={"location", "status", "description"},
        )

        if not event_fields and shipment_update.estimated_delivery is None:
            raise NothingToUpdate("Provide a status, location, description or date.")

        if shipment_update.estimated_delivery is not None:
            shipment.estimated_delivery = to_naive_utc(shipment_update.estimated_delivery)

        if event_fields:
            await self.event_service.add(shipment=shipment, **event_fields)

        if new_status == ShipmentStatus.delivered:
            await delete_shipment_verification_code(shipment.id)

        return await self._update(shipment)

    async def cancel(self, id: UUID, seller: Seller) -> Shipment:
        # * Validate the seller
        shipment = await self._get_owned_by_seller(id, seller)

        if shipment.status == ShipmentStatus.cancelled:
            raise InvalidStatusChange("This shipment is already cancelled.")

        if shipment.status == ShipmentStatus.delivered:
            raise InvalidStatusChange("A delivered shipment cannot be cancelled.")

        event = await self.event_service.add(
            shipment=shipment,
            status=ShipmentStatus.cancelled,
        )
        shipment.timeline.append(event)
        shipment.estimated_delivery = None
        await delete_shipment_verification_code(shipment.id)

        return await self._update(shipment)

    async def delete(self, id: UUID, seller: Seller) -> None:
        shipment = await self._get_owned_by_seller(id, seller)

        await self._delete(shipment)
        await delete_shipment_verification_code(shipment.id)

    async def rate(self, token: str, rating: int, comment: str | None):
        token_data = decode_url_safe_token(token, salt=REVIEW_SALT)

        if token_data is None or "id" not in token_data:
            raise InvalidToken("This review link is invalid or has expired.")

        shipment = await self.get(UUID(token_data["id"]))

        if shipment.review is not None:
            raise EntityAlreadyExists("This shipment has already been reviewed.")

        new_review = Review(
            rating=rating,
            comment=comment if comment else None,
            shipment_id=shipment.id,
        )  # type: ignore

        self.session.add(new_review)
        await self.session.commit()


    async def add_tag(self, id: UUID, tag_name: TagName, seller: Seller):
        shipment = await self._get_owned_by_seller(id, seller)
        tag = await tag_name.tag(self.session)

        if tag is None:
            raise EntityNotFound("Tag does not exist.")

        if any(existing_tag.id == tag.id for existing_tag in shipment.tags):
            raise EntityAlreadyExists("Tag already exists on shipment.")

        shipment.tags.append(tag)

        return await self._update(shipment)

    async def remove_tag(self, id: UUID, tag_name: TagName, seller: Seller):
        shipment = await self._get_owned_by_seller(id, seller)
        tag = await tag_name.tag(self.session)

        if tag is None:
            raise EntityNotFound("Tag does not exist.")

        try:
            shipment.tags.remove(tag)
        except ValueError:
            raise EntityNotFound("This shipment does not have that tag.")

        return await self._update(shipment)

    async def tagged(self, tag_name: TagName, seller: Seller) -> list[Shipment]:
        tag = await tag_name.tag(self.session)

        if tag is None:
            raise EntityNotFound("Tag does not exist.")

        return [shipment for shipment in tag.shipments if shipment.seller_id == seller.id]
