from datetime import datetime
import os
from pathlib import Path
import re
import resend
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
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
    allow_headers=["Content-Type"],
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
    }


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
