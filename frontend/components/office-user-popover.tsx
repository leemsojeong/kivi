"use client";

import { useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { API_URL, type CreateOfficeUserResult } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export function OfficeUserPopover() {
  const accessToken = useAppStore((state) => state.accessToken);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setMessage("");
    setError("");
    setSubmitting(true);
    try {
      let response: Response;
      try {
        response = await fetch(`${API_URL}/admin/users`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken ?? ""}`,
          },
          body: JSON.stringify({ email, password }),
        });
      } catch {
        throw new Error("백엔드에 연결할 수 없습니다.");
      }

      const result = (await response.json().catch(() => null)) as
        | (CreateOfficeUserResult & { detail?: unknown })
        | null;
      if (!response.ok || !result?.success) {
        throw new Error(typeof result?.detail === "string" ? result.detail : "사용자를 등록하지 못했습니다.");
      }

      setMessage(`${result.user.email ?? email} 주소로 비밀번호를 보냈습니다.`);
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "사용자를 등록하지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="사용자"
            className="size-10 rounded-2xl [@media(max-height:760px)]:size-8 text-muted-foreground hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          />
        }
      >
        <UserPlus className="size-5" strokeWidth={1.75} />
      </PopoverTrigger>
      <PopoverContent side="right" align="start" sideOffset={12} className="w-72 rounded-2xl p-4">
        <PopoverTitle className="text-sm font-semibold">사용자 등록</PopoverTitle>
        <p className="text-xs text-muted-foreground">
          등록한 사용자는 Agent Office 화면만 이용할 수 있어요.
        </p>
        <form onSubmit={handleSubmit} className="mt-3">
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="office-user-email">이메일</FieldLabel>
              <Input
                id="office-user-email"
                type="email"
                placeholder="m@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="office-user-password">비밀번호 (숫자 6자리)</FieldLabel>
              <Input
                id="office-user-password"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                pattern="\d{6}"
                maxLength={6}
                title="숫자 6자리를 입력하세요."
                value={password}
                onChange={(event) => setPassword(event.target.value.replace(/\D/g, "").slice(0, 6))}
                required
              />
            </Field>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {message && <FieldDescription role="status">{message}</FieldDescription>}
            <Button type="submit" disabled={submitting}>
              {submitting ? "전송 중..." : "전송"}
            </Button>
          </FieldGroup>
        </form>
      </PopoverContent>
    </Popover>
  );
}
