"use client";

import { type ChangeEvent, type FormEvent, useRef, useState } from "react";
import { Check, Copy, FileText, Mail, Paperclip, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { API_URL } from "@/lib/api";

const MAX_ATTACHMENTS = 3;
const IMAGE_ACCEPT = "image/png,image/jpeg,image/gif,image/webp";
const FILE_ACCEPT = ".pdf,.txt,.doc,.docx,.hwp";
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

type ContactRecipient = {
  email: string;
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

export function ContactMailButton() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [recipient, setRecipient] = useState<string | null>(null);
  const [recipientError, setRecipientError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [replyEmail, setReplyEmail] = useState("");
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const canSend =
    EMAIL_PATTERN.test(replyEmail.trim()) && content.trim().length > 0 && !sending;

  async function loadRecipient() {
    setRecipientError(null);
    try {
      const response = await fetch(`${API_URL}/contact/recipient`);
      if (!response.ok) {
        setRecipientError(await readError(response, "받는 사람 주소를 불러오지 못했습니다."));
        return;
      }
      const body = (await response.json()) as ContactRecipient;
      setRecipient(body.email);
    } catch {
      setRecipientError("백엔드 서버에 연결하지 못했습니다.");
    }
  }

  function openDialog() {
    setSentMessage(null);
    setError(null);
    dialogRef.current?.showModal();
    if (recipient === null) {
      void loadRecipient();
    }
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  async function copyRecipient() {
    if (recipient === null) return;
    try {
      await navigator.clipboard.writeText(recipient);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("메일 주소를 복사하지 못했습니다.");
    }
  }

  function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    const next = [...files, ...picked];
    if (next.length > MAX_ATTACHMENTS) {
      setError(`첨부파일은 최대 ${MAX_ATTACHMENTS}개까지 가능합니다.`);
    } else {
      setError(null);
    }
    setFiles(next.slice(0, MAX_ATTACHMENTS));
    setSentMessage(null);
  }

  function removeFile(index: number) {
    setFiles(files.filter((_, i) => i !== index));
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;
    setSending(true);
    setError(null);
    setSentMessage(null);

    const form = new FormData();
    form.append("reply_email", replyEmail.trim());
    form.append("content", content.trim());
    files.forEach((file) => form.append("files", file));

    try {
      const response = await fetch(`${API_URL}/contact/send`, { method: "POST", body: form });
      if (!response.ok) {
        setError(await readError(response, "메일을 보내지 못했습니다."));
        return;
      }
      const body = (await response.json()) as ContactSendResponse;
      if (!body.sent) {
        setError("메일을 보내지 못했습니다.");
        return;
      }
      setSentMessage(
        body.attachment_count > 0
          ? `메일을 보냈습니다. (첨부 ${body.attachment_count}개)`
          : "메일을 보냈습니다.",
      );
      setContent("");
      setFiles([]);
    } catch {
      setError("백엔드 서버에 연결하지 못했습니다.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-label="메일 보내기"
        title="메일 보내기"
        className={buttonVariants({
          variant: "ghost",
          size: "icon",
          className: "text-muted-foreground hover:text-foreground",
        })}
      >
        <Mail className="size-5" strokeWidth={1.75} />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="contact-mail-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-background p-0 text-foreground shadow-xl backdrop:bg-black/40"
      >
        <form onSubmit={send} className="flex flex-col gap-5 p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted">
                <Mail className="size-6" strokeWidth={1.75} />
              </span>
              <div>
                <h2 id="contact-mail-title" className="text-xl font-semibold">
                  메일 보내기
                </h2>
                <p className="text-sm text-muted-foreground">
                  아래에서 바로 보내거나, 본인 메일함에서 직접 발송하셔도 됩니다.
                </p>
              </div>
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={closeDialog} aria-label="닫기">
              <X />
            </Button>
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <p className="text-xs text-muted-foreground">받는 사람 · 클릭하면 메일 주소가 복사됩니다</p>
            {recipient !== null ? (
              <button
                type="button"
                onClick={copyRecipient}
                className="mt-2 flex items-center gap-2 font-semibold underline underline-offset-4"
              >
                {recipient}
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                <span className="sr-only">{copied ? "복사됨" : "복사"}</span>
              </button>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                {recipientError ?? "불러오는 중…"}
              </p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              메일 주소를 복사해 본인 메일함에서 발송하셔도 됩니다. 아래 양식을 이용하면 바로 전송됩니다.
            </p>
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-xs text-muted-foreground">회신받을 이메일</span>
            <Input
              type="email"
              value={replyEmail}
              onChange={(event) => {
                setReplyEmail(event.target.value);
                setSentMessage(null);
              }}
              placeholder="you@example.com"
              className="h-11"
              required
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-xs text-muted-foreground">내용</span>
            <textarea
              value={content}
              onChange={(event) => {
                setContent(event.target.value);
                setSentMessage(null);
              }}
              placeholder="전달할 내용을 입력하세요"
              rows={7}
              maxLength={5000}
              required
              className="w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-xs text-muted-foreground">
              첨부파일 (선택, 최대 {MAX_ATTACHMENTS}개) — 이미지 또는 PDF/TXT/DOC/HWP 첨부 가능
            </span>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => imageInputRef.current?.click()}
                disabled={files.length >= MAX_ATTACHMENTS}
              >
                <Paperclip />
                이미지 선택
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={files.length >= MAX_ATTACHMENTS}
              >
                <FileText />
                파일 선택
              </Button>
              <input ref={imageInputRef} type="file" accept={IMAGE_ACCEPT} multiple hidden onChange={addFiles} />
              <input ref={fileInputRef} type="file" accept={FILE_ACCEPT} multiple hidden onChange={addFiles} />
            </div>
            {files.length > 0 && (
              <ul className="flex flex-col gap-1">
                {files.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-1.5 text-sm"
                  >
                    <span className="truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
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

          {error !== null && <p className="text-sm text-destructive">{error}</p>}
          {sentMessage !== null && <p className="text-sm text-emerald-600">{sentMessage}</p>}

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={!canSend} className="min-w-24">
              {sending ? "보내는 중…" : "보내기"}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
