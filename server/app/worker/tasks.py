import logging

import httpx
from asgiref.sync import async_to_sync
from celery import Celery  # type: ignore
from fastapi_mail import ConnectionConfig, FastMail, MessageSchema, MessageType
from pydantic import EmailStr

from app.config import db_settings, notification_settings

from ..utils import TEMPLATE_DIR

logger = logging.getLogger("fastship.worker")

_THAIBULKSMS_URL = "https://api-v2.thaibulksms.com/sms"

fast_mail = FastMail(
    ConnectionConfig(
        **notification_settings.mail_connection(),
        TEMPLATE_FOLDER=TEMPLATE_DIR,
    )
)

send_message = async_to_sync(fast_mail.send_message)

# $ Inside of celery tasks, only synchronous code is allowed
# $ -> task should be synchronous function
app = Celery(
    "api_tasks",
    # ? Our task queue on which we can add a task and celery will pick up
    # ? and assign to available worker
    broker=db_settings.REDIS_URL(9),
    # ? A place to store return func resopnse data and send it back to api server
    backend=db_settings.REDIS_URL(9),
)
app.conf.update(
    broker_connection_retry_on_startup=True,
    result_expires=3600,
)


@app.task(
    autoretry_for=(Exception,),
    retry_backoff=True,
    max_retries=3,
)
def send_email_with_template(
    recipients: list[EmailStr],
    subject: str,
    context: dict,
    template_name: str,
):
    send_message(
        message=MessageSchema(
            recipients=recipients,  # type: ignore
            subject=subject,
            template_body=context,
            subtype=MessageType.html,
        ),
        template_name=template_name,
    )

    return f"Sent '{subject}' to {len(recipients)} recipient(s)"


async def _send_sms_request(to: str, body: str):
    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.post(
            _THAIBULKSMS_URL,
            headers={
                "accept": "application/json",
                "content-type": "application/x-www-form-urlencoded",
            },
            data={
                "msisdn": to,
                "message": body,
                "sender": notification_settings.THAIBULKSMS_SENDER,
            },
            auth=(
                notification_settings.THAIBULKSMS_API_KEY or "",
                notification_settings.THAIBULKSMS_API_SECRET or "",
            ),
        )
        response.raise_for_status()


send_sms_request = async_to_sync(_send_sms_request)


@app.task
def send_sms(to: str, body: str):
    if not notification_settings.sms_enabled:
        logger.warning("[SMS disabled] to=%s body=%s", to, body)
        return "SMS disabled"

    try:
        send_sms_request(to, body)
        logger.info("[SMS] Sent successfully to %s", to)
        return "SMS sent"
    except httpx.HTTPStatusError as e:
        logger.error("[SMS] HTTP error %s: %s", e.response.status_code, e.response.text)
    except Exception as e:
        logger.error("[SMS] Failed to send to %s: %r", to, e)
    return "SMS failed"
