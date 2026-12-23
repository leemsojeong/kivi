"use client";

import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BookUser,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileText,
  Inbox,
  Paperclip,
  PenLine,
  X,
} from "lucide-react";
import { AgentRobot } from "@/components/agent-robot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { API_URL, type InviteResult } from "@/lib/api";
import { useAppStore } from "@/lib/store";

const PAGE_SIZE = 20;
const PAGE_BLOCK = 10;
const MAX_ATTACHMENTS = 3;
const ATTACH_ACCEPT = "image/png,image/jpeg,image/gif,image/webp,.pdf,.txt,.doc,.docx,.hwp";
const INVITE_SUBJECT = "[kivi] 팀 프로젝트실 초대";
const INVITE_CONTENT = "안녕하세요.\n\nkivi 팀 프로젝트실에 초대합니다.\n아래 주소에서 이메일과 초기 비밀번호로 로그인하면 팀 프로젝트실이 열립니다.";
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

type MailView = "list" | "compose";

type MailItem = {
  id: string;
  direction: "received" | "sent";
  from_email: string;
  to_email: string;
  subject: string;
  content: string;
  attachment_names: string[];
  created_at: string;
};

type MailListResponse = {
  items: MailItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

type ContactSendResponse = {
  sent: boolean;
  attachment_count: number;
};

type ErrorResponse = {
  detail?: unknown;
};

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as ErrorResponse;
    return typeof body.detail === "string" ? body.detail : fallback;
  } catch {
    return fallback;
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  const blockStart = Math.floor((page - 1) / PAGE_BLOCK) * PAGE_BLOCK + 1;
  const blockEnd = Math.min(blockStart + PAGE_BLOCK - 1, totalPages);
  const pages = Array.from({ length: blockEnd - blockStart + 1 }, (_, i) => blockStart + i);
  const navButton = "size-8";

  return (
    <nav aria-label="메일 목록 페이지" className="flex flex-wrap items-center justify-center gap-1">
      <Button variant="ghost" size="icon" className={navButton} onClick={() => onChange(1)} disabled={page === 1} aria-label="첫 페이지">
        <ChevronsLeft />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className={navButton}
        onClick={() => onChange(blockStart - 1)}
        disabled={blockStart === 1}
        aria-label={`이전 ${PAGE_BLOCK}페이지`}
      >
        <ChevronLeft />
      </Button>
      {pages.map((number) => (
        <Button
          key={number}
          variant={number === page ? "default" : "ghost"}
          size="icon"
          className={`${navButton} tabular-nums`}
          onClick={() => onChange(number)}
          aria-current={number === page ? "page" : undefined}
        >
          {number}
        </Button>
      ))}
      <Button
        variant="ghost"
        size="icon"
        className={navButton}
        onClick={() => onChange(blockEnd + 1)}
        disabled={blockEnd === totalPages}
        aria-label={`다음 ${PAGE_BLOCK}페이지`}
      >
        <ChevronRight />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className={navButton}
        onClick={() => onChange(totalPages)}
        disabled={page === totalPages}
        aria-label="마지막 페이지"
      >
        <ChevronsRight />
      </Button>
    </nav>
  );
}

function MailList() {
  const hydrated = useAppStore((state) => state.hydrated);
  const accessToken = useAppStore((state) => state.accessToken);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<MailListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    // 저장된 로그인 토큰을 다 불러온 뒤에 요청한다.
    if (!hydrated) return;
    let cancelled = false;
    fetch(`${API_URL}/contact/mails?page=${page}&page_size=${PAGE_SIZE}`, {
      headers: { Authorization: `Bearer ${accessToken ?? ""}` },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(await readError(response, "메일 목록을 불러오지 못했습니다."));
        return (await response.json()) as MailListResponse;
      })
      .then((body) => {
        if (cancelled) return;
        setData(body);
        setError(null);
      })
      .catch((reason: unknown) => {
        if (cancelled) return;
        setError(reason instanceof Error && reason.message !== "Failed to fetch" ? reason.message : "백엔드 서버에 연결하지 못했습니다.");
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, accessToken, page]);

  function changePage(next: number) {
    setOpenId(null);
    setPage(next);
  }

  if (error !== null) return <p className="py-10 text-center text-sm text-destructive">{error}</p>;
  if (data === null) return <p className="py-10 text-center text-sm text-muted-foreground">불러오는 중…</p>;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        전체 <span className="font-semibold text-foreground tabular-nums">{data.total}</span>통 · {data.page} /{" "}
        {data.total_pages} 페이지
      </p>

      {data.items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
          아직 메일이 없어요.
        </p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
          {data.items.map((mail) => {
            const open = openId === mail.id;
            const received = mail.direction === "received";
            return (
              <li key={mail.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : mail.id)}
                  aria-expanded={open}
                  aria-controls={`mail-${mail.id}`}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/60 ${open ? "bg-muted/60" : ""}`}
                >
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                      received ? "bg-sky-500/15 text-sky-600 dark:text-sky-300" : "bg-pink-500/15 text-pink-600 dark:text-pink-300"
                    }`}
                  >
                    {received ? "받음" : "보냄"}
                  </span>
                  <span className="w-44 shrink-0 truncate text-sm text-muted-foreground">
                    {received ? mail.from_email : mail.to_email}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{mail.subject}</span>
                  {mail.attachment_names.length > 0 && <Paperclip className="size-3.5 shrink-0 text-muted-foreground" />}
                  <span className="hidden shrink-0 text-xs text-muted-foreground tabular-nums sm:block">
                    {formatDate(mail.created_at)}
                  </span>
                  <ChevronDown className={`size-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
                </button>

                {open && (
                  <div id={`mail-${mail.id}`} className="flex flex-col gap-3 bg-muted/30 px-4 py-4 text-sm">
                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <dt>보낸 사람</dt>
                      <dd className="text-foreground">{mail.from_email}</dd>
                      <dt>받는 사람</dt>
                      <dd className="text-foreground">{mail.to_email}</dd>
                      <dt>날짜</dt>
                      <dd className="text-foreground tabular-nums">{formatDate(mail.created_at)}</dd>
                    </dl>
                    <p className="whitespace-pre-wrap leading-relaxed">{mail.content}</p>
                    {mail.attachment_names.length > 0 && (
                      <ul className="flex flex-wrap gap-2">
                        {mail.attachment_names.map((name) => (
                          <li key={name} className="flex items-center gap-1 rounded-md bg-background px-2 py-1 text-xs">
                            <Paperclip className="size-3" />
                            {name}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Pagination page={data.page} totalPages={data.total_pages} onChange={changePage} />
    </div>
  );
}

function MailCompose({ onSent }: { onSent: () => void }) {
  const accessToken = useAppStore((state) => state.accessToken);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toEmail, setToEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [invite, setInvite] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSend =
    EMAIL_PATTERN.test(toEmail.trim()) && subject.trim().length > 0 && content.trim().length > 0 && !sending;

  function toggleInvite(checked: boolean) {
    setInvite(checked);
    setError(null);
    if (!checked) return;
    // 초대 메일에는 첨부파일을 넣지 않는다. 직접 쓴 제목과 내용은 그대로 둔다.
    setFiles([]);
    if (!subject.trim()) setSubject(INVITE_SUBJECT);
    if (!content.trim()) setContent(INVITE_CONTENT);
  }

  async function sendInvite() {
    const response = await fetch(`${API_URL}/admin/invites`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken ?? ""}` },
      body: JSON.stringify({ to_email: toEmail.trim(), subject: subject.trim(), content: content.trim() }),
    });
    if (!response.ok) {
      setError(await readError(response, "초대 메일을 보내지 못했습니다."));
      return;
    }
    const body = (await response.json()) as InviteResult;
    if (!body.sent) {
      setError("초대 메일을 보내지 못했습니다.");
      return;
    }
    onSent();
  }

  function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const next = [...files, ...Array.from(event.target.files ?? [])];
    event.target.value = "";
    setError(next.length > MAX_ATTACHMENTS ? `첨부파일은 최대 ${MAX_ATTACHMENTS}개까지 가능합니다.` : null);
    setFiles(next.slice(0, MAX_ATTACHMENTS));
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;
    setSending(true);
    setError(null);

    const form = new FormData();
    form.append("to_email", toEmail.trim());
    form.append("subject", subject.trim());
    form.append("content", content.trim());
    files.forEach((file) => form.append("files", file));

    try {
      if (invite) {
        await sendInvite();
        return;
      }
      const response = await fetch(`${API_URL}/send-email`, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken ?? ""}` },
        body: form,
      });
      if (!response.ok) {
        setError(await readError(response, "메일을 보내지 못했습니다."));
        return;
      }
      const body = (await response.json()) as ContactSendResponse;
      if (!body.sent) {
        setError("메일을 보내지 못했습니다.");
        return;
      }
      onSent();
    } catch {
      setError("백엔드 서버에 연결하지 못했습니다.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={send} className="flex flex-col gap-4">
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 has-checked:border-pink-500">
        <input
          type="checkbox"
          checked={invite}
          onChange={(e) => toggleInvite(e.target.checked)}
          className="mt-0.5 size-4 accent-pink-500"
        />
        <span>
          <span className="block text-sm font-medium">팀원 초대 메일로 보내기</span>
          <span className="block text-xs text-muted-foreground">
            로그인 계정을 만들고, 로그인 주소와 초기 비밀번호를 내용 아래에 자동으로 붙여 보내요. 주소록에 있는 이메일만 초대할 수 있어요.
          </span>
        </span>
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-xs text-muted-foreground">받는 사람</span>
        <Input type="email" value={toEmail} onChange={(e) => setToEmail(e.target.value)} placeholder="someone@example.com" className="h-10" required />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-xs text-muted-foreground">제목</span>
        <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="제목을 입력하세요" maxLength={200} className="h-10" required />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-xs text-muted-foreground">내용</span>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="전달할 내용을 입력하세요"
          rows={10}
          maxLength={5000}
          required
          className="w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        />
      </label>

      {!invite && (
        <div className="flex flex-col gap-2">
          <span className="text-xs text-muted-foreground">
            첨부파일 (선택, 최대 {MAX_ATTACHMENTS}개) — 이미지 또는 PDF/TXT/DOC/HWP
          </span>
          <div>
            <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={files.length >= MAX_ATTACHMENTS}>
              <FileText />
              파일 선택
            </Button>
            <input ref={fileInputRef} type="file" accept={ATTACH_ACCEPT} multiple hidden onChange={addFiles} />
          </div>
          {files.length > 0 && (
            <ul className="flex flex-col gap-1">
              {files.map((file, index) => (
                <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-1.5 text-sm">
                  <span className="truncate">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setFiles(files.filter((_, i) => i !== index))}
                    aria-label={`${file.name} 삭제`}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {error !== null && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={!canSend} className="min-w-24">
          {sending ? "보내는 중…" : invite ? "초대 보내기" : "보내기"}
        </Button>
      </div>
    </form>
  );
}

export function MailManager() {
  const [view, setView] = useState<MailView>("list");
  const [notice, setNotice] = useState<string | null>(null);

  function switchView(next: MailView) {
    setNotice(null);
    setView(next);
  }

  const tabs: { value: MailView; label: string; Icon: typeof Inbox }[] = [
    { value: "list", label: "메일 목록", Icon: Inbox },
    { value: "compose", label: "메일 쓰기", Icon: PenLine },
  ];

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-wrap items-center gap-4 rounded-3xl bg-slate-950 p-6 text-white">
        <div className="aspect-[124/156] w-20 shrink-0">
          <AgentRobot
            id="mail-page"
            palette={{ main: "#ec4899", light: "#f9a8d4", dark: "#be185d" }}
            gear="propeller"
            item="envelope"
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <h1 className="flex items-baseline gap-1.5 text-xl font-bold">
            메일 관리
            <span className="text-[10px] font-semibold tracking-widest text-pink-300">MAIL</span>
          </h1>
          <div role="tablist" aria-label="메일 화면" className="flex gap-2">
            {tabs.map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={view === value}
                onClick={() => switchView(value)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  view === value
                    ? "bg-pink-500 text-white"
                    : "border border-white/15 text-slate-300 hover:border-white/40 hover:text-white"
                }`}
              >
                <Icon className="size-4" />
                {label}
              </button>
            ))}
          </div>
          <Link
            href="/admin/mail/address-book"
            className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:border-white/40 hover:text-white"
          >
            <BookUser className="size-4" />
            주소록
          </Link>
        </div>
      </section>

      {notice !== null && <p className="text-sm text-emerald-600">{notice}</p>}

      <section role="tabpanel" aria-label={view === "list" ? "메일 목록" : "메일 쓰기"}>
        {view === "list" ? (
          <MailList />
        ) : (
          <MailCompose
            onSent={() => {
              setView("list");
              setNotice("메일을 보냈습니다.");
            }}
          />
        )}
      </section>
    </div>
  );
}
