from datetime import datetime, timedelta, timezone
from json import JSONDecodeError, dumps
from pathlib import Path
from typing import Any, Mapping, Union
from uuid import UUID, uuid4

import jwt
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

from .config import security_settings


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def to_naive_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value
    return value.astimezone(timezone.utc).replace(tzinfo=None)

_serializer = URLSafeTimedSerializer(security_settings.JWT_SECRET)

EMAIL_VERIFY_SALT = "email-verify"
PASSWORD_RESET_SALT = "password-reset"
REVIEW_SALT = "review"

# ? Reference of app directory
APP_DIR = Path(__file__).resolve().parent
TEMPLATE_DIR = APP_DIR / "templates"


def tracking_code(id: UUID) -> str:
    return f"FS-{id.hex[-8:].upper()}"


def generate_access_token(
    data: dict,
    expiry: timedelta = timedelta(minutes=30),
) -> str:
    return jwt.encode(
        payload={
            **data,
            "jti": str(uuid4()),
            "exp": datetime.now(timezone.utc) + expiry,
        },
        algorithm=security_settings.JWT_ALGORITHM,
        key=security_settings.JWT_SECRET,
    )


def decode_acces_token(token: str) -> Union[dict, None]:
    try:
        return jwt.decode(
            jwt=token,
            key=security_settings.JWT_SECRET,
            algorithms=[security_settings.JWT_ALGORITHM],
        )
    except jwt.PyJWTError:
        return None


def generate_url_safe_token(data: dict, salt: str | None = None) -> str:
    return _serializer.dumps(data, salt=salt)


def decode_url_safe_token(
    token: str,
    salt: str | None = None,
    expiry: timedelta | None = None,
) -> dict | None:
    try:
        return _serializer.loads(
            token,
            salt=salt,
            max_age=expiry.total_seconds() if expiry else None,  # type: ignore
        )
    except (BadSignature, SignatureExpired):
        return None


def print_label(data: Any, title: str | None = None):

    from rich import print
    from rich.panel import Panel

    try:
        data = dumps(data, indent=4) if isinstance(data, (dict, Mapping)) else data
    except JSONDecodeError:
        pass

    print()
    print(
        Panel(
            data,  # type: ignore
            title=title,
        ),
        end="\n\n",
    )
