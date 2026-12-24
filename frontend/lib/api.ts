import type { UserRole } from "@/lib/store";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8080";

// Agent Office 전용 사용자만 들어갈 수 있는 화면
export const OFFICE_PATH = "/admin";
// 작업빌딩. 5층 팀 프로젝트실로 들어가는 길이라 Agent Office 전용 사용자도 볼 수 있다.
export const TEAM_BUILDING_PATH = "/admin/building";
// 5층 팀 프로젝트실. Agent Office 전용 사용자도 들어갈 수 있다.
export const TEAM_OFFICE_PATH = "/admin/team";
// 초대받은 팀원이 처음 로그인하면 보는 초기 설정 화면
export const SETUP_PATH = "/admin/setup";

export type AuthUser = { id: string; email: string | null };

// POST /login, POST /auth/google/session 응답
export type LoginResult = {
  success: boolean;
  user: AuthUser;
  role: UserRole;
  setup_required: boolean;
  access_token: string;
};

// POST /admin/users 응답
export type CreateOfficeUserResult = {
  success: boolean;
  user: AuthUser;
};

// GET /admin/address-book 응답의 회원 한 명 (Supabase users 테이블)
export type AddressBookMember = {
  id: number;
  name: string;
  email: string;
  team: string;
  role: string;
  created_at: string | null;
};

export type AddressBookResult = {
  success: boolean;
  members: AddressBookMember[];
};

// GET /office/members 응답의 팀원 한 명
export type TeamOfficeMember = {
  id: number;
  name: string;
  team: string;
  role: string;
  nickname: string | null;
  character: number | null;
  is_me: boolean;
};

// POST /office/profile 응답
export type OfficeProfileResult = {
  success: boolean;
};

// POST /admin/invites 응답
export type InviteResult = {
  sent: boolean;
};

export type TeamOfficeResult = {
  success: boolean;
  members: TeamOfficeMember[];
};
