from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile, status

from ......domain.entities.contact_model import (
    ContactAttachment,
    ContactRecipient,
    ContactSendResponse,
    MailListResponse,
)
from ......use_cases.interactors.contact_interactor import ContactConfigError, ContactSendError, ContactInteractor

router = APIRouter(prefix="/contact")
# 관리자만 쓰는 메일 목록. 관리자 확인은 main.py에서 라우터를 등록할 때 붙인다.
admin_router = APIRouter(prefix="/contact")


@router.get("/recipient", response_model=ContactRecipient)
def get_contact_recipient():
    try:
        return ContactInteractor().get_recipient()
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
    service = ContactInteractor()
    try:
        model = service.build_model(reply_email, content, attachments)
        return service.send_message(model)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except ContactConfigError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    except ContactSendError as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(e))


@admin_router.get("/mails", response_model=MailListResponse)
def list_mails(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
):
    return ContactInteractor().list_mails(page, page_size)

