from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Form, Request, Response, status
from fastapi.templating import Jinja2Templates

from app.api.tag import APITag
from app.config import app_settings
from app.database.models import TagName
from app.utils import TEMPLATE_DIR, tracking_code

from ..dependencies import (
    CurrentPartnerDep,
    CurrentSellerDep,
    ShipmentServiceDep,
)
from ..schemas.auth import Message
from ..schemas.shipment import (
    ShipmentCreate,
    ShipmentRead,
    ShipmentUpdate,
)

router = APIRouter(prefix="/shipment", tags=[APITag.SHIPMENT])

templates = Jinja2Templates(TEMPLATE_DIR)


### Read a shipment by id
# ! FastAPI only looks for dependencies inside of the endpoints, not anywhere else
@router.get("/", response_model=ShipmentRead)
async def get_shipment(
    id: UUID,
    service: ShipmentServiceDep,
):
    return await service.get(id)


@router.get("/tracking/{tracking_id}", response_model=ShipmentRead)
async def get_shipment_by_tracking_id(
    tracking_id: str,
    service: ShipmentServiceDep,
):
    return await service.get_by_tracking_code(tracking_id)


### Create new shipment
@router.post(
    "/",
    response_model=ShipmentRead,
    name="Create Shipment",
    status_code=status.HTTP_201_CREATED,
    responses={
        status.HTTP_406_NOT_ACCEPTABLE: {
            "description": "No delivery partner serves the destination or all are at capacity."
        },
    },
)
async def create_shipment(
    seller: CurrentSellerDep,
    shipment_create: ShipmentCreate,
    service: ShipmentServiceDep,
):
    """Create a new shipment"""
    return await service.add(shipment_create, seller)


### Update a shipment by id
# ! Only authorized delivery partner can edit shipment
@router.patch(
    "/",
    response_model=ShipmentRead,
    responses={
        status.HTTP_409_CONFLICT: {"description": "Status change not allowed."},
    },
)
async def update_shipment(
    id: UUID,
    partner: CurrentPartnerDep,
    shipment_update: ShipmentUpdate,
    service: ShipmentServiceDep,
):
    return await service.update(id, shipment_update, partner)


### Delete a shipment by id
@router.delete("/", status_code=status.HTTP_204_NO_CONTENT)
async def delete_shipment(
    id: UUID,
    seller: CurrentSellerDep,
    service: ShipmentServiceDep,
):
    await service.delete(id, seller)

    return Response(status_code=status.HTTP_204_NO_CONTENT)


### Cancel a shipment by id
@router.post("/cancel", response_model=ShipmentRead)
async def cancel_shipment(
    id: UUID,
    seller: CurrentSellerDep,
    service: ShipmentServiceDep,
):
    return await service.cancel(id, seller)


### Track details of a shipment
@router.get("/track", include_in_schema=False)
async def get_tracking(
    request: Request,
    id: UUID,
    service: ShipmentServiceDep,
):
    shipment = await service.get(id)

    context = shipment.model_dump()

    context["partner"] = shipment.delivery_partner.name
    context["tracking_code"] = tracking_code(shipment.id)
    context["status"] = shipment.status
    context["timeline"] = list(reversed(shipment.timeline))

    return templates.TemplateResponse(
        request=request,
        name="track.html",
        context=context,
    )


@router.get("/review-form", include_in_schema=False)
async def get_review_form(
    request: Request,
    token: str,
):
    context = {"review_url": f"{app_settings.API_URL}{router.prefix}/review?token={token}"}

    return templates.TemplateResponse(
        request=request,
        name="review.html",
        context=context,
    )


### Submit a review for a shipment
@router.post("/review", response_model=Message)
async def submit_review(
    request: Request,
    token: str,
    rating: Annotated[int, Form(ge=1, le=5)],
    service: ShipmentServiceDep,
    comment: Annotated[str | None, Form(max_length=500)] = None,
):
    await service.rate(token, rating, comment)

    if "text/html" in request.headers.get("accept", ""):
        return templates.TemplateResponse(request=request, name="review_success.html")

    return {"detail": "Review Submitted! Thank you."}


### Add a tag to a shipment
@router.post("/tag", response_model=ShipmentRead)
async def add_tag_to_shipment(
    id: UUID,
    tag_name: TagName,
    seller: CurrentSellerDep,
    service: ShipmentServiceDep,
):
    return await service.add_tag(id, tag_name, seller)


### Remove a tag from a shipment
@router.delete("/tag", response_model=ShipmentRead)
async def remove_tag_from_shipment(
    id: UUID,
    tag_name: TagName,
    seller: CurrentSellerDep,
    service: ShipmentServiceDep,
):
    return await service.remove_tag(id, tag_name, seller)


### Get all shipments with a tag
@router.get("/tagged", response_model=list[ShipmentRead])
async def get_shipments_with_tag(
    tag_name: TagName,
    seller: CurrentSellerDep,
    service: ShipmentServiceDep,
):
    return await service.tagged(tag_name, seller)
