from datetime import datetime
import os
from pathlib import Path
import re
import resend
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, Field
from supabase import ClientOptions, create_client

from spokes.launcher.feature.adapter.inbound.api.v1.router.feature_router import router as feature_router
# from spokes.workspace.titanic.adapter.inbound.api.v1.router.titanic_router import router as titanic_router
from spokes.workspace.seoul.adapter.inbound.api.v1.router.seoul_router import router as cctv_router
from spokes.sample.controller.sample_controller import router as sample_router
from spokes.admin.mail.adapter.inbound.api.v1.router.contact_router import router as contact_router
from spokes.admin.mail.domain.entities.contact_model import ContactAttachment, ContactSendResponse
from spokes.admin.mail.use_cases.interactors.contact_interactor import ContactConfigError, ContactSendError, ContactInteractor

try:
    from supabase_auth.errors import AuthApiError
except ImportError:
    from gotrue.errors import AuthApiError

load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env")

app = FastAPI()
FRONTEND_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://127.0.0.1:5173,http://localhost:5173,http://kivikibi.com,http://www.kivikibi.com,https://kivikibi.com,https://www.kivikibi.com",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)
# app.include_router(titanic_router)
app.include_router(feature_router)
app.include_router(cctv_router)
app.include_router(sample_router)
app.include_router(contact_router)




class LoginRequest(BaseModel):
    email: str
    password: str


class GoogleSessionRequest(BaseModel):
    access_token: str


class OfficeUserRequest(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(pattern=r"^\d{6}$")


# Agent Office 화면만 쓸 수 있는 사용자의 역할 이름. Supabase app_metadata.role 에 저장한다.
OFFICE_ROLE = "office"
MEMBER_ROLE = "member"


def _user_role(user) -> str:
    app_metadata = getattr(user, "app_metadata", None) or {}
    return OFFICE_ROLE if app_metadata.get("role") == OFFICE_ROLE else MEMBER_ROLE


FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173").strip().rstrip("/")


def _create_supabase_client(flow_type: str = "pkce"):
    supabase_url = (os.getenv("SUPABASE_URL") or "").strip()
    supabase_key = (
        os.getenv("SUPABASE_KEY")
        or os.getenv("SUPABASE_PUBLISHABLE_KEY")
        or os.getenv("SUPABASE_ANON_KEY")
        or ""
    ).strip()
    if not supabase_url or not supabase_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Supabase 환경변수(SUPABASE_URL, SUPABASE_KEY)가 설정되지 않았습니다.",
        )
    return create_client(supabase_url, supabase_key, options=ClientOptions(flow_type=flow_type))


@app.post("/login")
def login(data: LoginRequest):
    email = data.email.strip()
    password = data.password
    if not email or not password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="이메일과 비밀번호를 입력하세요.",
        )

    # 프론트에서 넘어온 이메일 과 진입시간을 작성하는 로그
    print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] 로그인 요청 이메일: {email}", flush=True)

    supabase = _create_supabase_client()
    try:
        response = supabase.auth.sign_in_with_password(
            {
                "email": email,
                "password": password,
            }
        )
    except AuthApiError as e:
        print(
            f"[Supabase AuthApiError] status={getattr(e, 'status', None)} message={e}",
            flush=True,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="아이디 또는 비밀번호가 올바르지 않거나 승인되지 않은 계정입니다.",
        )
    except HTTPException:
        raise
    except Exception as e:
        print(f"[로그인 서버 오류] {type(e).__name__}: {e}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="로그인 확인 중 오류가 발생했습니다.",
        )

    if not response or not response.user or not response.session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="아이디 또는 비밀번호가 올바르지 않습니다.",
        )

    return {
        "success": True,
        "ok": True,
        "user": {
            "id": response.user.id,
            "email": response.user.email,
        },
        "role": _user_role(response.user),
        "access_token": response.session.access_token,
    }


@app.get("/auth/google/login")
def google_login():
    # Supabase가 구글 로그인 후 토큰을 프론트 /auth/callback 으로 넘기도록 implicit 흐름을 쓴다.
    supabase = _create_supabase_client(flow_type="implicit")
    try:
        response = supabase.auth.sign_in_with_oauth(
            {
                "provider": "google",
                "options": {"redirect_to": f"{FRONTEND_URL}/auth/callback"},
            }
        )
    except Exception as e:
        print(f"[구글 로그인 주소 생성 오류] {type(e).__name__}: {e}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="구글 로그인 주소를 만들지 못했습니다.",
        )
    return RedirectResponse(response.url)


@app.post("/auth/google/session")
def google_session(data: GoogleSessionRequest):
    access_token = data.access_token.strip()
    if not access_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="구글 로그인 토큰이 없습니다.",
        )

    supabase = _create_supabase_client()
    try:
        response = supabase.auth.get_user(access_token)
    except AuthApiError as e:
        print(
            f"[Supabase AuthApiError] status={getattr(e, 'status', None)} message={e}",
            flush=True,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="구글 로그인을 확인하지 못했습니다. 다시 로그인하세요.",
        )
    except HTTPException:
        raise
    except Exception as e:
        print(f"[구글 로그인 서버 오류] {type(e).__name__}: {e}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="구글 로그인 확인 중 오류가 발생했습니다.",
        )

    if not response or not response.user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="구글 로그인을 확인하지 못했습니다. 다시 로그인하세요.",
        )

    return {
        "success": True,
        "ok": True,
        "user": {
            "id": response.user.id,
            "email": response.user.email,
        },
        "role": _user_role(response.user),
        "access_token": access_token,
    }


def _create_supabase_admin_client():
    # 사용자를 직접 만드는 관리자 기능은 Supabase 비밀 키(secret / service_role)가 있어야 한다.
    supabase_url = (os.getenv("SUPABASE_URL") or "").strip()
    secret_key = (os.getenv("SUPABASE_SECRET_KEY") or os.getenv("SUPABASE_SERVICE_ROLE_KEY") or "").strip()
    if not supabase_url or not secret_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="SUPABASE_SECRET_KEY 환경변수가 설정되지 않아 사용자를 등록할 수 없습니다.",
        )
    return create_client(
        supabase_url,
        secret_key,
        options=ClientOptions(auto_refresh_token=False, persist_session=False),
    )


def _require_admin(authorization: str | None) -> None:
    # 로그인한 관리자(Agent Office 전용 사용자가 아닌 회원)만 사용자를 등록할 수 있다.
    token = (authorization or "").removeprefix("Bearer ").strip()
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="로그인이 필요합니다. 다시 로그인하세요.",
        )
    try:
        response = _create_supabase_client().auth.get_user(token)
    except HTTPException:
        raise
    except Exception as e:
        print(f"[관리자 확인 오류] {type(e).__name__}: {e}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="로그인이 만료되었습니다. 다시 로그인하세요.",
        )
    if not response or not response.user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="로그인이 만료되었습니다. 다시 로그인하세요.",
        )
    if _user_role(response.user) == OFFICE_ROLE:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="사용자를 등록할 권한이 없습니다.",
        )


def _send_office_password_mail(email: str, password: str) -> None:
    api_key = (os.getenv("RESEND_API_KEY") or "").strip()
    sender = (os.getenv("RESEND_FROM") or "").strip()
    if not api_key or not sender:
        raise RuntimeError("RESEND_API_KEY 또는 RESEND_FROM 환경변수가 설정되지 않았습니다.")
    resend.api_key = api_key
    resend.Emails.send(
        {
            "from": sender,
            "to": [email],
            "subject": "[KIVI] Agent Office 로그인 정보",
            "text": (
                "KIVI Agent Office 사용자로 등록되었습니다.\n\n"
                f"이메일: {email}\n"
                f"비밀번호: {password}\n\n"
                f"로그인: {FRONTEND_URL}/login\n"
                "로그인하면 Agent Office 화면만 이용할 수 있습니다."
            ),
        }
    )


@app.post("/admin/users", status_code=status.HTTP_201_CREATED)
def create_office_user(data: OfficeUserRequest, authorization: str | None = Header(default=None)):
    _require_admin(authorization)
    email = data.email.strip()
    admin = _create_supabase_admin_client()

    try:
        created = admin.auth.admin.create_user(
            {
                "email": email,
                "password": data.password,
                "email_confirm": True,
                "app_metadata": {"role": OFFICE_ROLE},
            }
        )
    except AuthApiError as e:
        print(f"[사용자 등록 오류] status={getattr(e, 'status', None)} message={e}", flush=True)
        if "already" in str(e).lower():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="이미 가입된 이메일입니다.",
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="사용자를 등록하지 못했습니다. 이메일과 비밀번호를 확인하세요.",
        )
    except Exception as e:
        print(f"[사용자 등록 서버 오류] {type(e).__name__}: {e}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="사용자 등록 중 오류가 발생했습니다.",
        )

    try:
        _send_office_password_mail(email, data.password)
    except Exception as e:
        # 메일이 안 가면 비밀번호를 알 길이 없으므로 방금 만든 사용자를 지운다.
        print(f"[비밀번호 메일 오류] {type(e).__name__}: {e}", flush=True)
        try:
            admin.auth.admin.delete_user(created.user.id)
        except Exception as cleanup_error:
            print(f"[사용자 등록 취소 오류] {type(cleanup_error).__name__}: {cleanup_error}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="비밀번호 메일을 보내지 못해 사용자 등록을 취소했습니다.",
        )

    return {
        "success": True,
        "ok": True,
        "user": {
            "id": created.user.id,
            "email": created.user.email,
        },
    }


# 주소록에 보여 줄 컬럼. password_hash 는 절대 내보내지 않는다.
ADDRESS_BOOK_COLUMNS = "id, name, email, team, role, created_at, last_login_at"


@app.get("/admin/address-book")
def list_address_book(authorization: str | None = Header(default=None)):
    _require_admin(authorization)
    admin = _create_supabase_admin_client()
    try:
        response = admin.table("users").select(ADDRESS_BOOK_COLUMNS).order("id").execute()
    except Exception as e:
        print(f"[주소록 조회 오류] {type(e).__name__}: {e}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="주소록(users 테이블)을 불러오지 못했습니다.",
        )

    members = [
        {
            "id": row.get("id"),
            "name": row.get("name") or "",
            "email": row.get("email") or "",
            "team": row.get("team") or "",
            "role": row.get("role") or "",
            "created_at": row.get("created_at"),
            "last_login_at": row.get("last_login_at"),
        }
        for row in (response.data or [])
    ]
    return {"success": True, "ok": True, "members": members}


resend.api_key = os.getenv("RESEND_API_KEY")


@app.post("/send-email", response_model=ContactSendResponse)
async def send_email(
    to_email: str = Form(...),
    subject: str = Form(...),
    content: str = Form(...),
    files: list[UploadFile] = File(default=[]),
):
    # 관리자 [메일 쓰기] 화면에서 보낸 메일. 검증·발송·저장은 ContactService가 맡는다.
    attachments = [
        ContactAttachment(
            filename=file.filename or "attachment",
            content_type=file.content_type or "application/octet-stream",
            data=await file.read(),
        )
        for file in files
    ]
    try:
        return ContactInteractor().compose_message(to_email, subject, content, attachments)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except ContactConfigError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    except ContactSendError as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(e))
