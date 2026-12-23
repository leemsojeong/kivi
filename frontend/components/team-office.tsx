"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { OfficeMap } from "@/components/office-map";
import { API_URL, type TeamOfficeMember, type TeamOfficeResult } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export function TeamOffice() {
  const hydrated = useAppStore((state) => state.hydrated);
  const loggedIn = useAppStore((state) => state.loggedIn);
  const accessToken = useAppStore((state) => state.accessToken);
  const [members, setMembers] = useState<TeamOfficeMember[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 저장된 로그인 토큰을 다 불러온 뒤에 요청한다.
    if (!hydrated || !loggedIn) return;
    let cancelled = false;
    fetch(`${API_URL}/office/members`, {
      headers: { Authorization: `Bearer ${accessToken ?? ""}` },
    })
      .then(async (response) => {
        const body = (await response.json().catch(() => null)) as (TeamOfficeResult & { detail?: unknown }) | null;
        if (!response.ok || !body?.success) {
          throw new Error(typeof body?.detail === "string" ? body.detail : "팀원 목록을 불러오지 못했습니다.");
        }
        return body;
      })
      .then((body) => {
        if (cancelled) return;
        setMembers(body.members);
        setError(null);
      })
      .catch((reason: unknown) => {
        if (cancelled) return;
        setError(
          reason instanceof Error && reason.message !== "Failed to fetch"
            ? reason.message
            : "백엔드 서버에 연결하지 못했습니다.",
        );
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, loggedIn, accessToken]);

  return (
    <section aria-labelledby="team-office-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-widest text-muted-foreground">5F</p>
          <h1 id="team-office-title" className="text-xl font-bold">
            팀 프로젝트실
          </h1>
        </div>
        {members !== null && error === null && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-emerald-500" />내 자리
          </p>
        )}
      </div>

      {hydrated && !loggedIn ? (
        <p className="text-sm text-muted-foreground">
          팀원만 볼 수 있는 화면입니다.{" "}
          <Link href="/login" className="text-foreground underline underline-offset-4">
            로그인하기
          </Link>
        </p>
      ) : error !== null ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : members === null ? (
        <p className="text-sm text-muted-foreground">사무실을 불러오는 중…</p>
      ) : (
        // 좁은 화면에서는 이름이 읽히도록 크기를 유지하고 옆으로 밀어서 본다.
        <div className="overflow-x-auto rounded-2xl">
          <OfficeMap members={members} />
        </div>
      )}
    </section>
  );
}
