from typing import Literal

from pydantic import BaseModel


class ContactRecipient(BaseModel):
    email: str


class ContactSendResponse(BaseModel):
    sent: bool
    attachment_count: int


MailDirection = Literal["received", "sent"]


class MailItem(BaseModel):
    id: str
    direction: MailDirection
    from_email: str
    to_email: str
    subject: str
    content: str
    attachment_names: list[str]
    created_at: str


class MailListResponse(BaseModel):
    items: list[MailItem]
    total: int
    page: int
    page_size: int
    total_pages: int


class ContactAttachment(BaseModel):
    filename: str
    content_type: str
    data: bytes


class ContactModel:

    def __init__(self):
        self._reply_email: str | None = None
        self._content: str | None = None
        self._attachments: list[ContactAttachment] = []

    @property
    def reply_email(self) -> str | None:
        return self._reply_email

    @reply_email.setter
    def reply_email(self, value: str) -> None:
        self._reply_email = value

    @property
    def content(self) -> str | None:
        return self._content

    @content.setter
    def content(self, value: str) -> None:
        self._content = value

    @property
    def attachments(self) -> list[ContactAttachment]:
        return self._attachments

    @attachments.setter
    def attachments(self, value: list[ContactAttachment]) -> None:
        self._attachments = value
