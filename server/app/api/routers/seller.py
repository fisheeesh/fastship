from typing import Annotated

from fastapi import APIRouter, Depends, Form, Request, status
from fastapi.responses import RedirectResponse
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.templating import Jinja2Templates

from app.api.schemas.shipment import ShipmentPage, ShipmentStats
from app.api.tag import APITag
from app.config import app_settings
from app.core.exceptions import FastShipException

from ...core.security import TokenData
from ...database.redis import add_jti_to_blacklist
from ...utils import TEMPLATE_DIR
from ..dependencies import (
    CurrentSellerDep,
    SellerServiceDep,
    ShipmentListParamsDep,
    ShipmentServiceDep,
    verify_seller_access_token,
)
from ..schemas.auth import ForgotPasswordRequest, Message
from ..schemas.seller import SellerCreate, SellerRead, SellerUpdate

router = APIRouter(prefix="/seller", tags=[APITag.SELLER])
templates = Jinja2Templates(TEMPLATE_DIR)


### Register a seller
@router.post(
    "/signup",
    response_model=SellerRead,
    status_code=status.HTTP_201_CREATED,
)
async def register_seller(seller: SellerCreate, service: SellerServiceDep):
    return await service.add(seller)


### Login the seller
@router.post("/login", response_model=TokenData)
async def login_seller(
    request_form: Annotated[OAuth2PasswordRequestForm, Depends()],
    service: SellerServiceDep,
):
    token = await service.login(request_form.username, request_form.password)

    return {
        "access_token": token,
        "token_type": "bearer",
    }


### Verify Seller Email
@router.get("/verify", include_in_schema=False)
async def verify_seller_email(token: str, service: SellerServiceDep):
    try:
        await service.verify_email(token)
        result = "success"
    except FastShipException:
        result = "failed"

    return RedirectResponse(
        f"{app_settings.FRONTEND_URL}/login?role=seller&verified={result}"
    )


### Get seller profile
@router.get("/me", response_model=SellerRead)
async def get_seller_profile(seller: CurrentSellerDep):
    return seller


### Update Seller Info
@router.patch("/me", response_model=SellerRead)
async def update_seller_profile(
    seller_update: SellerUpdate,
    seller: CurrentSellerDep,
    service: SellerServiceDep,
):
    return await service.update(seller, seller_update)


### Logout the seller
@router.post("/logout", response_model=Message)
async def logout_seller(
    token_data: Annotated[dict, Depends(verify_seller_access_token)],
):
    await add_jti_to_blacklist(token_data["jti"])

    return {"detail": "Successfully logged out as seller. See you again!"}


### Email Password Reset Link
@router.post("/forgot-password", response_model=Message)
async def forgot_seller_password(
    body: ForgotPasswordRequest,
    service: SellerServiceDep,
):
    await service.send_password_reset_link(body.email, router.prefix)

    return {"detail": "If an account exists for this email, a reset link is on its way."}


### Passwrod Reset Form
@router.get("/reset-password-form", include_in_schema=False)
async def get_seller_reset_password_form(request: Request, token: str):
    return templates.TemplateResponse(
        request=request,
        name="password/reset.html",
        context={
            "reset_url": f"{app_settings.API_URL}{router.prefix}/reset-password?token={token}"
        },
    )


### Reset Seller Password
@router.post("/reset-password", include_in_schema=False)
async def reset_seller_password(
    request: Request,
    token: str,
    password: Annotated[str, Form()],
    service: SellerServiceDep,
):
    is_success = await service.reset_password(token, password)

    return templates.TemplateResponse(
        request=request,
        name="password/reset_success.html"
        if is_success
        else "password/reset_failed.html",
        context={"login_url": f"{app_settings.FRONTEND_URL}/login?role=seller"},
    )


### Get all shipments created by the seller
@router.get("/shipments", response_model=ShipmentPage)
async def get_seller_shipments(
    seller: CurrentSellerDep,
    params: ShipmentListParamsDep,
    service: ShipmentServiceDep,
):
    return await service.list_for(seller, params)


@router.get("/shipments/stats", response_model=ShipmentStats)
async def get_seller_shipment_stats(
    seller: CurrentSellerDep,
    service: ShipmentServiceDep,
):
    return await service.stats_for(seller)
