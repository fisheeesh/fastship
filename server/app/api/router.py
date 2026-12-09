from fastapi import APIRouter

from .routers import contact, delivery_partner, seller, shipment

master_router = APIRouter()

master_router.include_router(shipment.router)
master_router.include_router(seller.router)
master_router.include_router(delivery_partner.router)
master_router.include_router(contact.router)
