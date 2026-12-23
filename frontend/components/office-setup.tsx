"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CHARACTERS, PersonSprite, characterFor } from "@/components/office-character";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { API_URL, TEAM_OFFICE_PATH, type OfficeProfileResult, type TeamOfficeMember, type TeamOfficeResult } from "@/lib/api";
import { useAppStore } from "@/lib/store";

const MAX_NICKNAME = 8;
const MAX_ROLE = 20;

function errorMessage(reason: unknown, fallback: string) {
  if (!(reason instanceof Error)) return fallback;
  return reason.message === "Failed to fetch" ? "백엔드 서버에 연결하지 못했습니다." : reason.message;
}

function SetupForm({ me, accessToken }: { me: TeamOfficeMember | null; accessToken: string }) {
  const router = useRouter();
  const completeSetup = useAppStore((state) => state.completeSetup);
  const [character, setCharacter] = useState(me ? characterFor(me) : 0);
  const [nickname, setNickname] = useState(me?.nickname ?? "");
  const [role, setRole] = useState(me?.role ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/office/profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ character, nickname: nickname.trim(), role: role.trim() }),
      });
      const body = (await response.json().catch(() => null)) as (OfficeProfileResult & { detail?: unknown }) | null;
      if (!response.ok || !body?.success) {
        throw new Error(typeof body?.detail === "string" ? body.detail : "설정을 저장하지 못했습니다. 입력한 내용을 확인하세요.");
      }
      completeSetup();
      router.replace(TEAM_OFFICE_PATH);
    } catch (reason) {
      setError(errorMessage(reason, "설정을 저장하지 못했습니다."));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold">{me ? `${me.name}님, 반가워요!` : "반가워요!"}</h1>
        <p className="text-sm text-muted-foreground">팀 프로젝트실에서 쓸 캐릭터와 닉네임, 역할을 정해 주세요.</p>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">캐릭터</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {CHARACTERS.map((item, index) => (
            <label
              key={item.name}
              className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-transparent bg-[#c9dcb1] p-3 transition hover:brightness-105 has-checked:border-emerald-600 has-checked:bg-[#fff0d0] has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                name="character"
                value={index}
                checked={character === index}
                onChange={() => setCharacter(index)}
                aria-label={item.name}
                className="sr-only"
              />
              <svg viewBox="0 0 42 45" className="h-16 w-auto" aria-hidden="true">
                <PersonSprite character={index} x={0} y={0} />
              </svg>
            </label>
          ))}
        </div>
      </fieldset>

      <FieldGroup className="gap-5">
        <Field>
          <FieldLabel htmlFor="setup-nickname">닉네임</FieldLabel>
          <Input
            id="setup-nickname"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            maxLength={MAX_NICKNAME}
            placeholder="예: 별똥별"
            required
          />
          <FieldDescription>{MAX_NICKNAME}자까지 쓸 수 있고, 내 자리 이름표에 보여요.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="setup-role">역할</FieldLabel>
          <Input
            id="setup-role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            maxLength={MAX_ROLE}
            placeholder="예: 프론트엔드 개발"
            required
          />
        </Field>
      </FieldGroup>

      {error !== null && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={saving || !nickname.trim() || !role.trim()}>
        {saving ? "저장하는 중…" : "저장하고 입장하기"}
      </Button>
    </form>
  );
}

export function OfficeSetup() {
  const hydrated = useAppStore((state) => state.hydrated);
  const loggedIn = useAppStore((state) => state.loggedIn);
  const accessToken = useAppStore((state) => state.accessToken);
  const [members, setMembers] = useState<TeamOfficeMember[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 저장된 로그인 토큰을 다 불러온 뒤에 요청한다.
    if (!hydrated || !loggedIn) return;
    let cancelled = false;
    fetch(`${API_URL}/office/members`, { headers: { Authorization: `Bearer ${accessToken ?? ""}` } })
      .then(async (response) => {
        const body = (await response.json().catch(() => null)) as (TeamOfficeResult & { detail?: unknown }) | null;
        if (!response.ok || !body?.success) {
          throw new Error(typeof body?.detail === "string" ? body.detail : "내 정보를 불러오지 못했습니다.");
        }
        if (!cancelled) setMembers(body.members);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(errorMessage(reason, "내 정보를 불러오지 못했습니다."));
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, loggedIn, accessToken]);

  return (
    <div className="mx-auto w-full max-w-xl">
      {(hydrated && !loggedIn) || error !== null ? (
        <p role="alert" className="text-sm text-muted-foreground">
          {error ?? "로그인이 필요합니다."}{" "}
          <Link href="/login" className="text-foreground underline underline-offset-4">
            로그인하기
          </Link>
        </p>
      ) : members === null ? (
        <p className="text-sm text-muted-foreground">불러오는 중…</p>
      ) : (
        <SetupForm me={members.find((member) => member.is_me) ?? null} accessToken={accessToken ?? ""} />
      )}
    </div>
  );
}
