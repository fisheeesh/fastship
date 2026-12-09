from secrets import randbelow
from typing import Any, Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import app_settings
from app.worker.tasks import send_email_with_template, send_sms

from ..database.models import Shipment, ShipmentEvent, ShipmentStatus
from ..database.redis import add_shipment_verification_code
from ..utils import REVIEW_SALT, generate_url_safe_token, tracking_code
from .base import BaseService


def generate_verification_code() -> int:
    return 100_000 + randbelow(900_000)


class ShipmentEventService(BaseService[ShipmentEvent]):
    def __init__(self, session: AsyncSession):
        super().__init__(ShipmentEvent, session)

    async def add(
        self,
        shipment: Shipment,
        location: Optional[int] = None,
        status: Optional[ShipmentStatus] = None,
        description: Optional[str] = None,
    ) -> ShipmentEvent:
        if location is None or status is None:
            last_event = await self.get_latest_event(shipment)
            location = location if location is not None else last_event.location
            status = status if status is not None else last_event.status

        new_event = ShipmentEvent(
            location=location,
            status=status,
            description=description
            if description
            else self._generate_description(
                status,
                location,
            ),
            shipment_id=shipment.id,
        )  # type: ignore

        await self._notify(shipment, status)

        return await self._add(new_event)

    async def get_latest_event(self, shipment: Shipment):
        timeline = shipment.timeline

        timeline.sort(key=lambda event: event.created_at)

        return timeline[-1]

    def _generate_description(self, status: ShipmentStatus, location: int):
        match status:
            case ShipmentStatus.placed:
                return "assigned delivery partner"
            case ShipmentStatus.out_for_delivery:
                return "shipment out for delivery"
            case ShipmentStatus.delivered:
                return "successfully delivered"
            case ShipmentStatus.cancelled:
                return "cancelled by the seller"
            case _:  # * and ShipmentStatus.in_transit
                return f"scanned at {location}"

    async def _notify(self, shipment: Shipment, status: ShipmentStatus):
        if status == ShipmentStatus.in_transit:
            return

        subject: str
        template_name: str
        context: dict[str, Any]

        match status:
            case ShipmentStatus.placed:
                subject = "Your Order is Shipping 🚐"
                template_name = "mail_placed.html"
                context = {
                    "id": tracking_code(shipment.id),
                    "seller": shipment.seller.name,
                    "partner": shipment.delivery_partner.name,
                    "tracking_url": f"{app_settings.FRONTEND_URL}/track/{tracking_code(shipment.id)}",
                }
            case ShipmentStatus.out_for_delivery:
                subject = "Your Order is Arriving Soon 🔜"
                template_name = "mail_out_for_delivery.html"
                context = {}

                code = generate_verification_code()
                await add_shipment_verification_code(shipment.id, code)

                if shipment.client_contact_phone:
                    send_sms.delay(
                        to=shipment.client_contact_phone,  # type: ignore
                        body=f"Your order is arriving soon! Share the {code} code with the delivery executive to receive your package.",
                    )
                else:
                    context = {"verification_code": code}
            case ShipmentStatus.delivered:
                token = generate_url_safe_token(
                    {"id": str(shipment.id)},
                    salt=REVIEW_SALT,
                )

                subject = "Your Order is Delivered ✅"
                template_name = "mail_delivered.html"
                context = {
                    "seller": shipment.seller.name,
                    "review_url": f"{app_settings.API_URL}/shipment/review-form?token={token}",
                }
            case ShipmentStatus.cancelled:
                subject = "Your Order Was Cancelled"
                template_name = "mail_cancelled.html"
                context = {}
            case _:
                return

        send_email_with_template.delay(
            recipients=[shipment.client_contact_email],
            subject=subject,
            context=context,
            template_name=template_name,
        )
