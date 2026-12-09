from typing import Annotated

from fastapi import APIRouter, Depends, Form, Request, status
from fastapi.responses import RedirectResponse
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.templating import Jinja2Templates

from app.api.schemas.shipment import ShipmentPage, ShipmentStats
from app.api.tag import APITag
from app.config import app_settings
from app.core.exceptions import FastShipException
from app.core.security import TokenData
from app.utils import TEMPLATE_DIR

from ...database.redis import add_jti_to_blacklist
from ..dependencies import (
    CurrentPartnerDep,
    PartnerServiceDep,
    ShipmentListParamsDep,
    ShipmentServiceDep,
    verify_partner_access_token,
)
from ..schemas.auth import ForgotPasswordRequest, Message
from ..schemas.delivery_partner import (
    DeliveryPartnerCreate,
    DeliveryPartnerRead,
    DeliveryPartnerUpdate,
)

router = APIRouter(prefix="/partner", tags=[APITag.PARTNER])
templates = Jinja2Templates(TEMPLATE_DIR)


### Register a delivery partner
@router.post(
    "/signup",
    response_model=DeliveryPartnerRead,
    status_code=status.HTTP_201_CREATED,
)
async def register_delivery_partner(
    partner: DeliveryPartnerCreate, service: PartnerServiceDep
):
    return await service.add(partner)


### Verify a delivery partner email
@router.get("/verify", include_in_schema=False)
async def verify_partner_email(token: str, service: PartnerServiceDep):
    try:
        await service.verify_email(token)
        result = "success"
    except FastShipException:
        result = "failed"

    return RedirectResponse(
        f"{app_settings.FRONTEND_URL}/login?role=partner&verified={result}"
    )


### Login a delivery partner
@router.post("/login", response_model=TokenData)
async def login_delivery_partner(
    request_form: Annotated[OAuth2PasswordRequestForm, Depends()],
    service: PartnerServiceDep,
):
    token = await service.login(request_form.username, request_form.password)

    return {
        "access_token": token,
        "token_type": "bearer",
    }


### Get partner profile
@router.get("/me", response_model=DeliveryPartnerRead)
async def get_partner_profile(partner: CurrentPartnerDep):
    return partner


### Update the delivery partner
@router.patch("/me", response_model=DeliveryPartnerRead)
async def update_partner_profile(
    partner_update: DeliveryPartnerUpdate,
    partner: CurrentPartnerDep,
    service: PartnerServiceDep,
):
    return await service.update(partner, partner_update)


### Logout a delivery patner
@router.post("/logout", response_model=Message)
async def logout_delivery_partner(
    token_data: Annotated[dict, Depends(verify_partner_access_token)],
):
    await add_jti_to_blacklist(token_data["jti"])
    return {"detail": "Successfully logged out as delivery partner. See you again!"}


### Forgot password link
@router.post("/forgot-password", response_model=Message)
async def forgot_partner_password(
    body: ForgotPasswordRequest,
    service: PartnerServiceDep,
):
    await service.send_password_reset_link(body.email, router.prefix)

    return {"detail": "If an account exists for this email, a reset link is on its way."}


### Reset password form
@router.get("/reset-password-form", include_in_schema=False)
async def get_partner_reset_password_form(request: Request, token: str):
    return templates.TemplateResponse(
        request=request,
        name="password/reset.html",
        context={
            "reset_url": f"{app_settings.API_URL}{router.prefix}/reset-password?token={token}"
        },
    )


### Reset password
@router.post("/reset-password", include_in_schema=False)
async def reset_partner_password(
    request: Request,
    token: str,
    password: Annotated[str, Form()],
    service: PartnerServiceDep,
):
    is_success = await service.reset_password(token, password)

    return templates.TemplateResponse(
        request=request,
        name="password/reset_success.html"
        if is_success
        else "password/reset_failed.html",
        context={"login_url": f"{app_settings.FRONTEND_URL}/login?role=partner"},
    )


## Get all shipments assigned to the delivery partner
@router.get("/shipments", response_model=ShipmentPage)
async def get_partner_shipments(
    partner: CurrentPartnerDep,
    params: ShipmentListParamsDep,
    service: ShipmentServiceDep,
):
    return await service.list_for(partner, params)


@router.get("/shipments/stats", response_model=ShipmentStats)
async def get_partner_shipment_stats(
    partner: CurrentPartnerDep,
    service: ShipmentServiceDep,
):
    return await service.stats_for(partner)
