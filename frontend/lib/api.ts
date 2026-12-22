import type { UserRole } from "@/lib/store";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8080";

// Agent Office 전용 사용자만 들어갈 수 있는 화면
export const OFFICE_PATH = "/admin";

export type AuthUser = { id: string; email: string | null };

// POST /login, POST /auth/google/session 응답
export type LoginResult = {
  success: boolean;
  user: AuthUser;
  role: UserRole;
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
  last_login_at: string | null;
};

export type AddressBookResult = {
  success: boolean;
  members: AddressBookMember[];
};
