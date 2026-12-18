"use client";

import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { API_URL } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const setLoggedIn = useAppStore((state) => state.setLoggedIn);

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

    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.success) {
      throw new Error(result?.detail ?? "로그인에 실패했습니다.");
    }

    setLoggedIn(true);
    router.push("/chat");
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
