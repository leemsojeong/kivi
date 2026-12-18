from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile, status

from ..model.contact_model import (
    ContactAttachment,
    ContactRecipient,
    ContactSendResponse,
    MailListResponse,
)
from ..service.contact_service import ContactConfigError, ContactSendError, ContactService

router = APIRouter(prefix="/contact")


@router.get("/recipient", response_model=ContactRecipient)
def get_contact_recipient():
    try:
        return ContactService().get_recipient()
    except ContactConfigError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/send", response_model=ContactSendResponse)
async def send_contact_message(
    reply_email: str = Form(...),
    content: str = Form(...),
    files: list[UploadFile] = File(default=[]),
):
    attachments = [
        ContactAttachment(
            filename=file.filename or "attachment",
            content_type=file.content_type or "application/octet-stream",
            data=await file.read(),
        )
        for file in files
    ]
    service = ContactService()
    try:
        model = service.build_model(reply_email, content, attachments)
        return service.send_message(model)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except ContactConfigError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    except ContactSendError as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(e))


@router.get("/mails", response_model=MailListResponse)
def list_mails(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    return ContactService().list_mails(page, page_size)

