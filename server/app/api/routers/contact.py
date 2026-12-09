from fastapi import APIRouter, status

from app.api.tag import APITag
from app.config import app_settings
from app.worker.tasks import send_email_with_template

from ..schemas.auth import ContactRequest, Message

router = APIRouter(tags=[APITag.GENERAL])


@router.post("/contact", response_model=Message, status_code=status.HTTP_202_ACCEPTED)
async def send_contact_message(body: ContactRequest):
    send_email_with_template.delay(
        recipients=[app_settings.CONTACT_EMAIL],
        subject=f"New message from {body.first_name} {body.last_name}".strip(),
        context=body.model_dump(),
        template_name="mail_contact.html",
    )

    return {"detail": "Thanks! We will get back to you soon."}
