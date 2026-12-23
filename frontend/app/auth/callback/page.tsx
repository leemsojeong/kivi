"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_URL, OFFICE_PATH, SETUP_PATH, type LoginResult } from "@/lib/api";
import { useAppStore } from "@/lib/store";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  signup_disabled: "가입된 회원만 로그인할 수 있습니다. 관리자에게 회원 등록을 요청하세요.",
  access_denied: "구글 로그인이 취소되었거나 거부되었습니다.",
};

function getAuthErrorMessage(params: URLSearchParams[]): string | null {
  for (const param of params) {
    const errorCode = param.get("error_code") ?? param.get("error");
    const errorDescription = param.get("error_description");
    if (!errorCode && !errorDescription) continue;
    const knownMessage = errorCode ? AUTH_ERROR_MESSAGES[errorCode] : undefined;
    return knownMessage ?? errorDescription ?? "구글 로그인에 실패했습니다.";
  }
  return null;
}

async function confirmGoogleLogin(): Promise<LoginResult> {
  // Supabase는 로그인 결과를 주소의 # 뒤에, 거절 이유는 ? 뒤나 # 뒤에 붙여서 돌려보낸다.
  const hashParams = new URLSearchParams(window.location.hash.slice(1));
  const queryParams = new URLSearchParams(window.location.search);
  window.history.replaceState(null, "", window.location.pathname);

  const errorMessage = getAuthErrorMessage([hashParams, queryParams]);
  if (errorMessage) throw new Error(errorMessage);

  const accessToken = hashParams.get("access_token");
  if (!accessToken) throw new Error("구글 로그인 정보가 없습니다. 다시 로그인하세요.");

  let response: Response;
  try {
    response = await fetch(`${API_URL}/auth/google/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ access_token: accessToken }),
    });
  } catch {
    throw new Error("백엔드에 연결할 수 없습니다.");
  }

  const result = (await response.json().catch(() => null)) as
    | (LoginResult & { detail?: string })
    | null;
  if (!response.ok || !result?.success) {
    throw new Error(result?.detail ?? "구글 로그인에 실패했습니다.");
  }
  return result;
}

export default function AuthCallbackPage() {
  const router = useRouter();
  const setSession = useAppStore((state) => state.setSession);
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    // 개발 모드에서 effect가 두 번 실행돼도 토큰 확인은 한 번만 한다.
    if (started.current) return;
    started.current = true;
    confirmGoogleLogin()
      .then((result) => {
        setSession(result.role, result.access_token, result.setup_required);
        router.replace(result.setup_required ? SETUP_PATH : OFFICE_PATH);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "구글 로그인에 실패했습니다.");
      });
  }, [router, setSession]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3">
      {error ? (
        <>
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          <Link href="/login" className="text-sm underline underline-offset-4">
            로그인 화면으로 돌아가기
          </Link>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">구글 로그인 확인 중...</p>
      )}
    </main>
  );
}
