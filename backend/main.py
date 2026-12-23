from datetime import datetime
import os
from pathlib import Path
import re
import secrets
from typing import Annotated
import resend
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, Field, StringConstraints
from supabase import ClientOptions, create_client

from spokes.launcher.feature.adapter.inbound.api.v1.router.feature_router import router as feature_router
# from spokes.workspace.titanic.adapter.inbound.api.v1.router.titanic_router import router as titanic_router
from spokes.workspace.seoul.adapter.inbound.api.v1.router.seoul_router import router as cctv_router
from spokes.sample.controller.sample_controller import router as sample_router
from spokes.admin.mail.adapter.inbound.api.v1.router.contact_router import admin_router as mail_admin_router, router as contact_router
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


def _setup_required(user) -> bool:
    # 초대받은 팀원은 처음 로그인하면 캐릭터, 닉네임, 역할을 정해야 한다.
    app_metadata = getattr(user, "app_metadata", None) or {}
    return _user_role(user) == OFFICE_ROLE and not app_metadata.get("setup_done")


# 초대 메일에 넣는 공개 사이트 주소. 내 컴퓨터(localhost) 주소는 팀원이 열 수 없다.
PUBLIC_SITE_URL = os.getenv("PUBLIC_SITE_URL", "https://www.kivikibi.com").strip().rstrip("/")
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
        "setup_required": _setup_required(response.user),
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
        "setup_required": _setup_required(response.user),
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


def _admin_emails() -> set[str]:
    # 관리자로 인정할 이메일 목록. 쉼표로 여러 개를 적을 수 있다.
    return {
        email.strip().lower()
        for email in os.getenv("ADMIN_EMAILS", "").split(",")
        if email.strip()
    }


def _get_login_user(authorization: str | None):
    # 로그인 토큰을 Supabase에서 확인하고 그 사용자를 돌려준다.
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
    return response.user


def _login_email(user) -> str:
    return (user.email or "").strip().lower()


def _require_admin(authorization: str | None = Header(default=None)) -> None:
    # ADMIN_EMAILS 에 적힌 이메일로 로그인한 사용자만 관리자로 인정한다.
    admin_emails = _admin_emails()
    if not admin_emails:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="ADMIN_EMAILS 환경변수가 설정되지 않아 관리자를 확인할 수 없습니다.",
        )
    user = _get_login_user(authorization)
    if _user_role(user) == OFFICE_ROLE or _login_email(user) not in admin_emails:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자 권한이 없습니다.",
        )


app.include_router(mail_admin_router, dependencies=[Depends(_require_admin)])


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


class InviteRequest(BaseModel):
    to_email: Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")]
    subject: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
    content: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=5000)]


class InviteResponse(BaseModel):
    sent: bool


# 헷갈리기 쉬운 글자(0, O, 1, l, I)는 초기 비밀번호에 쓰지 않는다.
PASSWORD_LETTERS = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"


@app.post(
    "/admin/invites",
    status_code=status.HTTP_201_CREATED,
    response_model=InviteResponse,
    dependencies=[Depends(_require_admin)],
)
def invite_member(data: InviteRequest):
    # 팀원의 로그인 계정을 만들고 초기 비밀번호를 메일로 보낸다.
    email = data.to_email.lower()
    admin = _create_supabase_admin_client()
    try:
        rows = admin.table("users").select("email").execute().data or []
        existing = next(
            (user for user in admin.auth.admin.list_users(page=1, per_page=1000) if _login_email(user) == email),
            None,
        )
    except Exception as e:
        print(f"[초대 조회 오류] {type(e).__name__}: {e}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="팀원 정보를 확인하지 못해 초대하지 않았습니다.",
        )
    # 주소를 잘못 적어 모르는 사람에게 비밀번호가 가지 않도록 주소록에 있는 사람만 초대한다.
    if email not in {(row.get("email") or "").strip().lower() for row in rows}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="주소록(users 테이블)에 없는 이메일입니다. 이메일을 확인하세요.",
        )
    if existing is not None and not _setup_required(existing):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="이미 가입해서 쓰고 있는 이메일입니다.",
        )

    password = "".join(secrets.choice(PASSWORD_LETTERS) for _ in range(10))
    try:
        if existing is None:
            created = admin.auth.admin.create_user(
                {
                    "email": email,
                    "password": password,
                    "email_confirm": True,
                    "app_metadata": {"role": OFFICE_ROLE},
                }
            )
        else:
            # 아직 초기 설정을 하지 않은 팀원을 다시 초대하면 비밀번호를 새로 만든다.
            admin.auth.admin.update_user_by_id(existing.id, {"password": password})
    except Exception as e:
        print(f"[초대 계정 오류] {type(e).__name__}: {e}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="로그인 계정을 만들지 못해 초대하지 않았습니다.",
        )

    try:
        ContactInteractor().send_invite(email, data.subject, data.content, f"{PUBLIC_SITE_URL}/login", password)
    except Exception as e:
        # 메일이 안 가면 비밀번호를 알 길이 없으므로 방금 만든 계정을 지운다.
        print(f"[초대 메일 오류] {type(e).__name__}: {e}", flush=True)
        if existing is None:
            try:
                admin.auth.admin.delete_user(created.user.id)
            except Exception as cleanup_error:
                print(f"[초대 취소 오류] {type(cleanup_error).__name__}: {cleanup_error}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="초대 메일을 보내지 못했습니다. 잠시 뒤 다시 보내세요.",
        )
    return InviteResponse(sent=True)


# 주소록에 보여 줄 컬럼. password_hash 는 절대 내보내지 않는다.
ADDRESS_BOOK_COLUMNS = "id, name, email, team, role, created_at"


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
        }
        for row in (response.data or [])
    ]
    return {"success": True, "ok": True, "members": members}


class TeamOfficeMember(BaseModel):
    id: int
    name: str
    team: str
    role: str
    nickname: str | None
    character: int | None
    is_me: bool


class TeamOfficeResponse(BaseModel):
    success: bool
    members: list[TeamOfficeMember]


def _require_team_user(authorization: str | None = Header(default=None)):
    # 관리자가 등록한 사용자와 관리자만 5층 팀 프로젝트실을 쓸 수 있다.
    user = _get_login_user(authorization)
    if _user_role(user) != OFFICE_ROLE and _login_email(user) not in _admin_emails():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="등록된 팀원만 볼 수 있습니다. 관리자에게 등록을 요청하세요.",
        )
    return user


@app.get("/office/members", response_model=TeamOfficeResponse)
def list_team_office_members(user=Depends(_require_team_user)):
    # 5층 팀 프로젝트실의 자리 목록. 이메일은 내보내지 않는다.
    my_email = _login_email(user)
    admin = _create_supabase_admin_client()
    try:
        response = admin.table("users").select("id, name, email, team, role").order("id").execute()
        profiles = {
            _login_email(account): account.app_metadata or {}
            for account in admin.auth.admin.list_users(page=1, per_page=1000)
        }
    except Exception as e:
        print(f"[팀 프로젝트실 조회 오류] {type(e).__name__}: {e}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="팀원 목록(users 테이블)을 불러오지 못했습니다.",
        )
    members = []
    for row in response.data or []:
        email = (row.get("email") or "").strip().lower()
        # 팀원이 초기 설정에서 직접 정한 값이 있으면 테이블 값보다 먼저 쓴다.
        profile = profiles.get(email, {})
        members.append(
            TeamOfficeMember(
                id=row["id"],
                name=row.get("name") or "",
                team=row.get("team") or "",
                role=profile.get("job_role") or row.get("role") or "",
                nickname=profile.get("nickname"),
                character=profile.get("character"),
                is_me=bool(my_email) and email == my_email,
            )
        )
    return TeamOfficeResponse(success=True, members=members)


# 고를 수 있는 캐릭터 수. frontend/components/office-character.tsx 의 CHARACTERS 개수와 같아야 한다.
CHARACTER_COUNT = 12


class OfficeProfileRequest(BaseModel):
    nickname: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=8)]
    role: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=20)]
    character: int = Field(ge=0, lt=CHARACTER_COUNT)


class OfficeProfileResponse(BaseModel):
    success: bool


@app.post("/office/profile", response_model=OfficeProfileResponse)
def save_office_profile(data: OfficeProfileRequest, user=Depends(_require_team_user)):
    # 로그인한 본인의 캐릭터, 닉네임, 역할만 저장한다. 화면 권한(role)과 섞이지 않게 역할은 job_role 로 둔다.
    try:
        _create_supabase_admin_client().auth.admin.update_user_by_id(
            user.id,
            {
                "app_metadata": {
                    **(user.app_metadata or {}),
                    "nickname": data.nickname,
                    "job_role": data.role,
                    "character": data.character,
                    "setup_done": True,
                }
            },
        )
    except HTTPException:
        raise
    except Exception as e:
        print(f"[초기 설정 저장 오류] {type(e).__name__}: {e}", flush=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="설정을 저장하지 못했습니다. 잠시 뒤 다시 시도하세요.",
        )
    return OfficeProfileResponse(success=True)


resend.api_key = os.getenv("RESEND_API_KEY")


@app.post("/send-email", response_model=ContactSendResponse)
async def send_email(
    to_email: str = Form(...),
    subject: str = Form(...),
    content: str = Form(...),
    files: list[UploadFile] = File(default=[]),
    authorization: str | None = Header(default=None),
):
    _require_admin(authorization)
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
