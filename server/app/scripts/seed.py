import asyncio
from datetime import timedelta

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models import (
    DeliveryPartner,
    Location,
    Seller,
    Shipment,
    ShipmentEvent,
    ShipmentStatus,
    Tag,
    TagName,
)
from app.database.session import async_session, create_db_tables, engine
from app.services.user import hash_password
from app.utils import utc_now

DEMO_PASSWORD = "fastship123"

TAG_INSTRUCTIONS = {
    TagName.EXPRESS: "Prioritise this parcel on the next run.",
    TagName.STANDARD: "Deliver in the normal route order.",
    TagName.FRAGILE: "Handle with care. Keep upright, never stack heavy items on top.",
    TagName.HEAVY: "Over 15 kg. Use a trolley and two hands.",
    TagName.INTERNATIONAL: "Check customs paperwork before hand-over.",
    TagName.DOMESTIC: "Domestic route, no customs checks needed.",
    TagName.TEMPERATURE_CONTROLLED: "Keep in the cooler box until delivery.",
    TagName.GIFT: "Gift parcel. Do not include the invoice.",
    TagName.RETURN: "Return to sender, collect the customer's signature.",
    TagName.DOCUMENTS: "Documents only. Keep flat and dry.",
}

SELLER = {
    "name": "StandUP Goods",
    "email": "seller@fastship.dev",
    "address": "88 Sukhumvit Road, Khlong Toei, Bangkok",
    "zip_code": 10110,
}

PARTNERS = [
    {
        "name": "Fish Rider",
        "email": "partner@fastship.dev",
        "max_handling_capacity": 40,
        "zip_codes": [10110, 10120, 10200, 10330, 10400, 10500],
    },
    {
        "name": "Metro Express",
        "email": "metro@fastship.dev",
        "max_handling_capacity": 15,
        "zip_codes": [10120, 10250, 10260],
    },
]

SHIPMENTS = [
    ("Ceramic coffee mugs (x4)", 2.4, 10330, 9, ShipmentStatus.delivered, [TagName.FRAGILE]),
    ("Running shoes", 1.1, 10400, 8, ShipmentStatus.delivered, [TagName.STANDARD]),
    ("Mechanical keyboard", 1.6, 10200, 7, ShipmentStatus.delivered, [TagName.EXPRESS]),
    ("Linen bed sheets", 2.0, 10500, 6, ShipmentStatus.delivered, []),
    ("Cast iron skillet", 3.8, 10110, 6, ShipmentStatus.cancelled, [TagName.HEAVY]),
    ("Board game bundle", 2.9, 10330, 5, ShipmentStatus.delivered, [TagName.GIFT]),
    ("Contract documents", 1.0, 10120, 4, ShipmentStatus.out_for_delivery, [TagName.DOCUMENTS, TagName.EXPRESS]),
    ("Monstera plant", 4.5, 10400, 3, ShipmentStatus.in_transit, [TagName.FRAGILE]),
    ("Espresso machine", 9.5, 10500, 3, ShipmentStatus.in_transit, [TagName.HEAVY, TagName.FRAGILE]),
    ("Wireless earbuds", 1.0, 10200, 2, ShipmentStatus.out_for_delivery, [TagName.EXPRESS]),
    ("Yoga mat", 1.5, 10110, 2, ShipmentStatus.in_transit, []),
    ("Frozen dumplings box", 3.0, 10250, 1, ShipmentStatus.placed, [TagName.TEMPERATURE_CONTROLLED]),
    ("Desk lamp", 1.9, 10330, 1, ShipmentStatus.placed, [TagName.STANDARD]),
    ("Kids picture books", 2.2, 10400, 0, ShipmentStatus.placed, [TagName.GIFT]),
]

PROGRESS = [
    ShipmentStatus.placed,
    ShipmentStatus.in_transit,
    ShipmentStatus.out_for_delivery,
    ShipmentStatus.delivered,
]


async def _get_or_create_location(session: AsyncSession, zip_code: int) -> Location:
    location = await session.get(Location, zip_code)
    if location is None:
        location = Location(zip_code=zip_code)
        session.add(location)
    return location


async def _seed_tags(session: AsyncSession) -> dict[TagName, Tag]:
    tags: dict[TagName, Tag] = {}
    for name, instruction in TAG_INSTRUCTIONS.items():
        tag = await session.scalar(select(Tag).where(Tag.name == name))
        if tag is None:
            tag = Tag(name=name, instruction=instruction)  # type: ignore
            session.add(tag)
        tags[name] = tag
    await session.flush()
    return tags


async def _seed_partners(session: AsyncSession) -> list[DeliveryPartner]:
    partners = []
    for data in PARTNERS:
        partner = await session.scalar(
            select(DeliveryPartner).where(DeliveryPartner.email == data["email"])
        )
        if partner is None:
            partner = DeliveryPartner(
                name=data["name"],
                email=data["email"],
                email_verified=True,
                password_hash=hash_password(DEMO_PASSWORD),
                max_handling_capacity=data["max_handling_capacity"],
            )  # type: ignore
            partner.servicable_locations = [
                await _get_or_create_location(session, zip_code)
                for zip_code in data["zip_codes"]
            ]
            session.add(partner)
        partners.append(partner)
    await session.flush()
    return partners


def _description(status: ShipmentStatus, location: int, partner: str) -> str:
    match status:
        case ShipmentStatus.placed:
            return f"assigned to {partner}."
        case ShipmentStatus.in_transit:
            return f"scanned at hub {location}"
        case ShipmentStatus.out_for_delivery:
            return "shipment out for delivery"
        case ShipmentStatus.delivered:
            return "successfully delivered"
        case ShipmentStatus.cancelled:
            return "cancelled by the seller"


async def _seed_shipments(
    session: AsyncSession,
    seller: Seller,
    partners: list[DeliveryPartner],
    tags: dict[TagName, Tag],
):
    now = utc_now()

    for index, (content, weight, destination, days_ago, final, tag_names) in enumerate(
        SHIPMENTS
    ):
        partner = next(
            (p for p in partners if destination in p.servicable_zip_codes),
            partners[0],
        )
        created = now - timedelta(days=days_ago, hours=index % 5 + 1)

        shipment = Shipment(
            content=content,
            weight=weight,
            destination=destination,
            client_contact_email=f"customer{index + 1}@example.com",
            client_contact_phone=None,
            created_at=created,
            estimated_delivery=None
            if final == ShipmentStatus.cancelled
            else created + timedelta(days=3),
            seller_id=seller.id,
            delivery_partner_id=partner.id,
        )  # type: ignore
        shipment.tags = [tags[name] for name in tag_names]
        session.add(shipment)
        await session.flush()

        steps = (
            [ShipmentStatus.placed, ShipmentStatus.cancelled]
            if final == ShipmentStatus.cancelled
            else PROGRESS[: PROGRESS.index(final) + 1]
        )
        for step_index, status in enumerate(steps):
            location = seller.zip_code if status == ShipmentStatus.placed else destination
            session.add(
                ShipmentEvent(
                    created_at=created + timedelta(hours=step_index * 9 + step_index),
                    location=location,
                    status=status,
                    description=_description(status, location, partner.name),
                    shipment_id=shipment.id,
                )  # type: ignore
            )


async def seed() -> None:
    await create_db_tables()

    async with async_session() as session:
        tags = await _seed_tags(session)
        partners = await _seed_partners(session)

        seller = await session.scalar(select(Seller).where(Seller.email == SELLER["email"]))
        if seller is None:
            seller = Seller(
                **SELLER,
                email_verified=True,
                password_hash=hash_password(DEMO_PASSWORD),
            )  # type: ignore
            session.add(seller)
            await session.flush()
            await _seed_shipments(session, seller, partners, tags)
            created = True
        else:
            created = False

        await session.commit()

    await engine.dispose()

    print("Seed complete.")
    print(f"  Seller:  {SELLER['email']} / {DEMO_PASSWORD}")
    for partner in PARTNERS:
        print(f"  Partner: {partner['email']} / {DEMO_PASSWORD}")
    if not created:
        print("  Demo seller already existed, shipments were left untouched.")


if __name__ == "__main__":
    asyncio.run(seed())
