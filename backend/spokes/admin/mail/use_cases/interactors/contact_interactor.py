import json
import math
import os
import re
import threading
import uuid
from datetime import datetime
from pathlib import Path

import resend

from ...domain.entities.contact_model import (
    ContactAttachment,
    ContactModel,
    ContactRecipient,
    ContactSendResponse,
    MailDirection,
    MailItem,
    MailListResponse,
)

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
MAX_CONTENT_LENGTH = 5000
MAX_SUBJECT_LENGTH = 200
MAX_ATTACHMENTS = 3
MAX_FILE_BYTES = 10 * 1024 * 1024
MAX_TOTAL_BYTES = 20 * 1024 * 1024
ALLOWED_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp",
    ".pdf", ".txt", ".doc", ".docx", ".hwp",
}
MAIL_STORE_PATH = Path(__file__).resolve().parent.parent.parent / "data" / "mails.json"
MAIL_STORE_LOCK = threading.Lock()


class ContactConfigError(RuntimeError):
    pass


class ContactSendError(RuntimeError):
    pass


class ContactInteractor:

    def __init__(self):
        pass

    @staticmethod
    def _require_env(name: str) -> str:
        value = (os.getenv(name) or "").strip()
        if not value:
            raise ContactConfigError(f"환경변수 {name}가 설정되지 않았습니다.")
        return value

    @staticmethod
    def _validate_email(email: str, label: str) -> str:
        email = email.strip()
        if not EMAIL_PATTERN.fullmatch(email):
            raise ValueError(f"{label} 형식이 올바르지 않습니다.")
        return email

    @staticmethod
    def _validate_subject(subject: str) -> str:
        subject = subject.strip()
        if not subject:
            raise ValueError("제목을 입력하세요.")
        if len(subject) > MAX_SUBJECT_LENGTH:
            raise ValueError(f"제목은 {MAX_SUBJECT_LENGTH}자까지 입력할 수 있습니다.")
        return subject

    @staticmethod
    def _validate_content(content: str) -> str:
        content = content.strip()
        if not content:
            raise ValueError("내용을 입력하세요.")
        if len(content) > MAX_CONTENT_LENGTH:
            raise ValueError(f"내용은 {MAX_CONTENT_LENGTH}자까지 입력할 수 있습니다.")
        return content

    @staticmethod
    def _validate_attachments(attachments: list[ContactAttachment]) -> None:
        if len(attachments) > MAX_ATTACHMENTS:
            raise ValueError(f"첨부파일은 최대 {MAX_ATTACHMENTS}개까지 가능합니다.")
        total_bytes = 0
        for attachment in attachments:
            if Path(attachment.filename).suffix.lower() not in ALLOWED_EXTENSIONS:
                raise ValueError(f"첨부할 수 없는 파일 형식입니다: {attachment.filename}")
            if len(attachment.data) > MAX_FILE_BYTES:
                raise ValueError(f"파일 하나는 10MB까지 첨부할 수 있습니다: {attachment.filename}")
            total_bytes += len(attachment.data)
        if total_bytes > MAX_TOTAL_BYTES:
            raise ValueError("첨부파일 전체 크기는 20MB까지 가능합니다.")

    def get_recipient(self) -> ContactRecipient:
        return ContactRecipient(email=self._require_env("CONTACT_EMAIL"))

    def build_model(
        self,
        reply_email: str,
        content: str,
        attachments: list[ContactAttachment],
    ) -> ContactModel:
        reply_email = self._validate_email(reply_email, "회신받을 이메일")
        content = self._validate_content(content)
        self._validate_attachments(attachments)

        model = ContactModel()
        model.reply_email = reply_email
        model.content = content
        model.attachments = attachments
        return model

    def _post_resend(
        self,
        to_email: str,
        reply_to: str,
        subject: str,
        text: str,
        attachments: list[ContactAttachment],
    ) -> None:
        resend.api_key = self._require_env("RESEND_API_KEY")
        sender = self._require_env("RESEND_FROM")
        params: resend.Emails.SendParams = {
            "from": sender,
            "to": [to_email],
            "reply_to": reply_to,
            "subject": subject,
            "text": text,
            "attachments": [
                {"filename": attachment.filename, "content": list(attachment.data)}
                for attachment in attachments
            ],
        }
        try:
            resend.Emails.send(params)
        except resend.exceptions.ResendError as e:
            print(f"[Resend 오류] code={e.code} message={e.message}", flush=True)
            raise ContactSendError(f"메일 발송 서비스가 거절했습니다. ({e.code}) {e.message}".strip())
        except Exception as e:
            print(f"[Resend 연결 오류] {type(e).__name__}: {e}", flush=True)
            raise ContactSendError("메일 발송 서비스에 연결하지 못했습니다.")

    @staticmethod
    def _read_store() -> list[dict]:
        if not MAIL_STORE_PATH.exists():
            return []
        return json.loads(MAIL_STORE_PATH.read_text(encoding="utf-8"))

    def _save_mail(
        self,
        direction: MailDirection,
        from_email: str,
        to_email: str,
        subject: str,
        content: str,
        attachments: list[ContactAttachment],
    ) -> None:
        item = MailItem(
            id=uuid.uuid4().hex,
            direction=direction,
            from_email=from_email,
            to_email=to_email,
            subject=subject,
            content=content,
            attachment_names=[attachment.filename for attachment in attachments],
            created_at=datetime.now().isoformat(timespec="seconds"),
        )
        # 메일은 이미 나갔으므로 기록에 실패해도 발송 실패로 처리하지 않는다. 버셀처럼 파일을 쓸 수 없는 서버도 있다.
        try:
            with MAIL_STORE_LOCK:
                mails = self._read_store()
                mails.append(item.model_dump())
                MAIL_STORE_PATH.parent.mkdir(parents=True, exist_ok=True)
                MAIL_STORE_PATH.write_text(json.dumps(mails, ensure_ascii=False, indent=2), encoding="utf-8")
        except (OSError, ValueError) as e:
            print(f"[메일 기록 오류] {type(e).__name__}: {e}", flush=True)

    def send_message(self, model: ContactModel) -> ContactSendResponse:
        recipient = self._require_env("CONTACT_EMAIL")
        subject = f"[kivi] 메일 보내기 - {model.reply_email}"
        self._post_resend(
            to_email=recipient,
            reply_to=model.reply_email,
            subject=subject,
            text=f"회신받을 이메일: {model.reply_email}\n\n{model.content}",
            attachments=model.attachments,
        )
        self._save_mail("received", model.reply_email, recipient, subject, model.content, model.attachments)
        return ContactSendResponse(sent=True, attachment_count=len(model.attachments))

    def compose_message(
        self,
        to_email: str,
        subject: str,
        content: str,
        attachments: list[ContactAttachment],
    ) -> ContactSendResponse:
        to_email = self._validate_email(to_email, "받는 사람 이메일")
        subject = self._validate_subject(subject)
        content = self._validate_content(content)
        self._validate_attachments(attachments)

        sender_email = self._require_env("CONTACT_EMAIL")
        self._post_resend(
            to_email=to_email,
            reply_to=sender_email,
            subject=subject,
            text=content,
            attachments=attachments,
        )
        self._save_mail("sent", sender_email, to_email, subject, content, attachments)
        return ContactSendResponse(sent=True, attachment_count=len(attachments))

    def send_invite(self, to_email: str, subject: str, content: str, login_url: str, password: str) -> None:
        to_email = self._validate_email(to_email, "받는 사람 이메일")
        subject = self._validate_subject(subject)
        content = self._validate_content(content)
        sender_email = self._require_env("CONTACT_EMAIL")
        self._post_resend(
            to_email=to_email,
            reply_to=sender_email,
            subject=subject,
            text=(
                f"{content}\n\n"
                f"로그인 주소: {login_url}\n"
                f"이메일: {to_email}\n"
                f"초기 비밀번호: {password}\n\n"
                "처음 로그인하면 캐릭터, 닉네임, 역할을 정하는 화면이 나옵니다."
            ),
            attachments=[],
        )
        # 비밀번호는 보낸 메일 기록에 남기지 않는다.
        self._save_mail(
            "sent",
            sender_email,
            to_email,
            subject,
            f"{content}\n\n(로그인 정보는 보안을 위해 기록하지 않았습니다.)",
            [],
        )

    def list_mails(self, page: int, page_size: int) -> MailListResponse:
        with MAIL_STORE_LOCK:
            mails = [MailItem(**mail) for mail in self._read_store()]
        mails.sort(key=lambda mail: mail.created_at, reverse=True)
        total = len(mails)
        total_pages = max(1, math.ceil(total / page_size))
        page = min(page, total_pages)
        start = (page - 1) * page_size
        return MailListResponse(
            items=mails[start:start + page_size],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )
