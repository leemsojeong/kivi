"use client";

import { useEffect, useState } from "react";
import { BookUser } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { API_URL, type AddressBookMember, type AddressBookResult } from "@/lib/api";
import { useAppStore } from "@/lib/store";

function formatDate(value: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("ko-KR");
}

export function AddressBook() {
  const hydrated = useAppStore((state) => state.hydrated);
  const accessToken = useAppStore((state) => state.accessToken);
  const [members, setMembers] = useState<AddressBookMember[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 저장된 로그인 토큰을 다 불러온 뒤에 요청한다.
    if (!hydrated) return;
    let cancelled = false;
    fetch(`${API_URL}/admin/address-book`, {
      headers: { Authorization: `Bearer ${accessToken ?? ""}` },
    })
      .then(async (response) => {
        const body = (await response.json().catch(() => null)) as
          | (AddressBookResult & { detail?: unknown })
          | null;
        if (!response.ok || !body?.success) {
          throw new Error(typeof body?.detail === "string" ? body.detail : "주소록을 불러오지 못했습니다.");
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
  }, [hydrated, accessToken]);

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-wrap items-center gap-3 rounded-3xl bg-slate-950 p-6 text-white">
        <BookUser className="size-8 text-pink-300" />
        <h1 className="flex items-baseline gap-1.5 text-xl font-bold">
          주소록
          <span className="text-[10px] font-semibold tracking-widest text-pink-300">MEMBERS</span>
        </h1>
        {members !== null && <span className="text-sm text-slate-400">회원 {members.length}명</span>}
      </section>

      {error !== null ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : members === null ? (
        <p className="text-sm text-muted-foreground">주소록을 불러오는 중…</p>
      ) : members.length === 0 ? (
        <p className="text-sm text-muted-foreground">등록된 회원이 없습니다.</p>
      ) : (
        <div className="rounded-2xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">번호</TableHead>
                <TableHead>이름</TableHead>
                <TableHead>이메일</TableHead>
                <TableHead>팀</TableHead>
                <TableHead>역할</TableHead>
                <TableHead>등록일</TableHead>
                <TableHead>최근 로그인</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="text-muted-foreground">{member.id}</TableCell>
                  <TableCell className="font-medium">{member.name}</TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>{member.team}</TableCell>
                  <TableCell>{member.role}</TableCell>
                  <TableCell>{formatDate(member.created_at)}</TableCell>
                  <TableCell>{formatDate(member.last_login_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
