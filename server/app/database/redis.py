from datetime import timedelta
from uuid import UUID

from redis.asyncio import Redis

from app.config import db_settings

_token_blacklist = Redis(
    host=db_settings.REDIS_HOST,
    port=db_settings.REDIS_PORT,
    db=0,
)

_shipment_verification_code = Redis(
    host=db_settings.REDIS_HOST,
    port=db_settings.REDIS_PORT,
    db=1,
    decode_responses=True,
)

_BLACKLIST_TTL = timedelta(hours=1)
_VERIFICATION_CODE_TTL = timedelta(days=7)


async def add_jti_to_blacklist(jti: str):
    await _token_blacklist.set(jti, "blacklisted", ex=_BLACKLIST_TTL)


async def is_jti_blacklisted(jti: str) -> bool:
    return bool(await _token_blacklist.exists(jti))


async def add_shipment_verification_code(id: UUID, code: int):
    await _shipment_verification_code.set(str(id), code, ex=_VERIFICATION_CODE_TTL)


async def get_shipment_verification_code(id: UUID) -> str | None:
    code = await _shipment_verification_code.get(str(id))
    return str(code) if code is not None else None


async def delete_shipment_verification_code(id: UUID) -> None:
    await _shipment_verification_code.delete(str(id))
