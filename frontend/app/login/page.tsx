"use client";

import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { API_URL, OFFICE_PATH, SETUP_PATH, type LoginResult } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAppStore((state) => state.setSession);

  async function handleLogin(email: string, password: string) {
    let response: Response;
    try {
      response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
    } catch {
      throw new Error("백엔드에 연결할 수 없습니다.");
    }

    const result = (await response.json().catch(() => null)) as (LoginResult & { detail?: string }) | null;
    if (!response.ok || !result?.success) {
      throw new Error(result?.detail ?? "로그인에 실패했습니다.");
    }

    setSession(result.role, result.access_token, result.setup_required);
    // 초대받은 팀원은 캐릭터, 닉네임, 역할부터 정한다.
    if (result.setup_required) {
      router.push(SETUP_PATH);
      return;
    }
    // Agent Office 전용 사용자는 Agent Office 화면으로만 보낸다.
    router.push(result.role === "office" ? OFFICE_PATH : "/chat");
  }

  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="w-full max-w-sm">
        <LoginForm
          onLogin={handleLogin}
          onGoogleLogin={() => {
            window.location.assign(new URL("/auth/google/login", API_URL));
          }}
        />
      </div>
    </div>
  );
}
