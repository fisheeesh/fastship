from datetime import timedelta
from typing import TypeVar, Union
from uuid import UUID

import bcrypt
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import app_settings
from app.worker.tasks import send_email_with_template

from ..core.exceptions import (
    BadCredentials,
    BadPassword,
    ClientNotVerified,
    EntityAlreadyExists,
    EntityNotFound,
    InvalidToken,
)
from ..database.models import DeliveryPartner, Seller
from ..utils import (
    EMAIL_VERIFY_SALT,
    PASSWORD_RESET_SALT,
    decode_url_safe_token,
    generate_access_token,
    generate_url_safe_token,
)
from .base import BaseService


def hash_password(password: str) -> str:
    return bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt(),
    ).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(
            password.encode("utf-8"),
            password_hash.encode("utf-8"),
        )
    except (TypeError, ValueError):
        return False


UserT = TypeVar("UserT", Seller, DeliveryPartner)


class UserService(BaseService[UserT]):
    def __init__(
        self,
        model: type[UserT],
        session: AsyncSession,
    ):
        super().__init__(model, session)

    async def _get_by_email(self, email: str) -> Union[UserT, None]:
        return await self.session.scalar(
            select(self.model).where(
                func.lower(self.model.email) == email.strip().lower()  # type: ignore
            ),
        )

    async def verify_email(self, token: str):
        token_data = decode_url_safe_token(
            token,
            salt=EMAIL_VERIFY_SALT,
            expiry=timedelta(days=7),
        )

        if not token_data:
            raise InvalidToken("This verification link is invalid or has expired.")

        user = await self._get(UUID(token_data["id"]))

        if user is None:
            raise EntityNotFound("User not found.")
        user.email_verified = True

        await self._update(user)  # type: ignore

    async def _add_user(self, data: dict, router_prefix: str):
        user_data = dict(data)
        user_data["email"] = user_data["email"].strip().lower()

        if await self._get_by_email(user_data["email"]):
            raise EntityAlreadyExists("This email is already registered.")

        password = user_data.pop("password", None)
        if not password:
            raise BadPassword("Password is required.")

        user = self.model(
            **user_data,
            password_hash=hash_password(password),
        )  # type: ignore

        # * Add the use to database and get refreshed data
        user = await self._add(user)
        # * Generate the token with user id
        token = generate_url_safe_token(
            {
                # ? Email can be skipped as not use in our case
                # "email": user.email,  # type: ignore
                "id": str(user.id),  # type: ignore
            },
            salt=EMAIL_VERIFY_SALT,
        )

        # * Send registration email with verification link
        send_email_with_template.delay(
            recipients=[user.email],  # type: ignore
            subject="Verify Your Account with FastShip",
            context={
                "username": user.name,  # type: ignore
                "verification_url": f"{app_settings.API_URL}/{router_prefix}/verify?token={token}",
            },
            template_name="mail_email_verify.html",
        )

        return user

    async def _login(self, email: str, password: str) -> str:
        user = await self._get_by_email(email)

        if user is None or not verify_password(
            password,
            user.password_hash,
        ):
            raise BadCredentials("Invalid email or password.")

        if not user.email_verified:
            raise ClientNotVerified(
                "Please verify your email first. Check your inbox for the link."
            )

        return generate_access_token(
            data={
                "user": {
                    "name": user.name,
                    "id": str(user.id),  # type: ignore
                },
            }
        )

    async def send_password_reset_link(self, email: str, router_prefix: str):
        user = await self._get_by_email(email)

        if not user:
            return

        token = generate_url_safe_token(
            {"id": str(user.id)},  # type: ignore
            salt=PASSWORD_RESET_SALT,
        )

        send_email_with_template.delay(
            recipients=[user.email],  # type: ignore
            subject="FastShip Account Password Reset",
            context={
                "username": user.name,
                "reset_url": f"{app_settings.API_URL}{router_prefix}/reset-password-form?token={token}",
            },
            template_name="mail_password_reset.html",
        )

    async def reset_password(self, token: str, password: str) -> bool:
        token_data = decode_url_safe_token(
            token,
            salt=PASSWORD_RESET_SALT,
            expiry=timedelta(days=1),
        )

        if not token_data or not (8 <= len(password) <= 72):
            return False

        user = await self._get(UUID(token_data["id"]))  # type: ignore

        if user is None:
            raise EntityNotFound("User not found.")

        user.password_hash = hash_password(password)

        await self._update(user)

        return True
