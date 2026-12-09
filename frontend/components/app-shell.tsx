"use client";

import { type ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AtSign,
  BookOpen,
  Bot,
  Camera,
  CodeXml,
  Globe,
  GraduationCap,
  Home,
  Mail,
  Moon,
  SquarePlay,
  Sun,
  User,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";

const REMOTE_TOP_ICONS = [
  { label: "홈", Icon: Home, active: true },
  { label: "학습", Icon: GraduationCap, active: false },
  { label: "어시스턴트", Icon: Bot, active: false },
  { label: "코드", Icon: CodeXml, active: false },
  { label: "문서", Icon: BookOpen, active: false },
];

const REMOTE_BOTTOM_ICONS = [
  { label: "영상", Icon: SquarePlay },
  { label: "사진", Icon: Camera },
  { label: "멘션", Icon: AtSign },
  { label: "웹", Icon: Globe },
  { label: "메일", Icon: Mail },
];

function BrandIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
    >
      {children}
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    label: "인스타그램",
    href: "https://www.instagram.com/kivi_kibi/",
    icon: (
      <BrandIcon>
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <path d="M17.5 6.5h.01" />
      </BrandIcon>
    ),
  },
  {
    label: "유튜브",
    href: "https://www.youtube.com/channel/UCNabqMsJjAu4u6JIFZQSVPA",
    icon: (
      <BrandIcon>
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </BrandIcon>
    ),
  },
  {
    label: "스레드",
    href: "https://www.threads.com/@kivi_kibi",
    icon: (
      <BrandIcon>
        <path d="M19 7.5c-1.333-3-3.667-4.5-7-4.5-5 0-8 2.5-8 9s3.5 9 8 9 7-3 7-5-1-5-7-5c-2.5 0-3 1.25-3 2.5 0 1.5 1 2.5 2.5 2.5 2.5 0 3.5-1.5 3.5-5s-2-4-3-4-1.833.333-2.5 1" />
      </BrandIcon>
    ),
  },
  {
    label: "X (구 트위터)",
    href: "https://x.com/kiviS2kibi",
    icon: (
      <BrandIcon>
        <path d="M4 4l11.733 16h4.267l-11.733-16z" />
        <path d="M4 20l6.768-6.768m2.46-2.46L20 4" />
      </BrandIcon>
    ),
  },
];

function TitanicIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M10.2 2v13" />
      <path d="M10.2 2.4c1.7-.4 3 .6 4.8 0l-1 1.3 1 1.2c-1.8.6-3.1-.4-4.8 0" />
      <path d="M10.2 5.8 4.4 13.4h5.8" />
      <path d="M10.2 5.8c2.7 2.1 5 4.8 6.8 7.6h-6.8" />
      <path d="M3.2 15h17.6c-.8 2.8-2.2 4.6-4.1 5.5" />
      <path d="M3.2 15c.8 2.8 2.2 4.6 4.1 5.5" />
      <path d="M4 17.2h16" />
      <path d="M2 20.5Q3.8 22 5.4 20.2Q7.1 22 8.8 20.2Q10.5 22 12.2 20.2Q13.9 22 15.6 20.2Q17.3 22 19 20.2Q20.5 21.8 22 20.5" />
    </svg>
  );
}

function Remote({ onHome }: { onHome: () => void }) {
  return (
    <aside
      aria-label="리모컨"
      className="fixed top-4 bottom-4 left-4 z-40 flex w-14 flex-col items-center justify-between overflow-y-auto rounded-full border border-border bg-background/95 py-2 shadow-xs"
    >
      <div className="flex flex-col items-center gap-1.5">
        {REMOTE_TOP_ICONS.map(({ label, Icon, active }) => (
          <Button
            key={label}
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            onClick={active ? onHome : undefined}
            className={
              active
                ? "size-10 rounded-2xl bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/20"
                : "size-10 rounded-2xl text-muted-foreground hover:text-foreground"
            }
          >
            <Icon className="size-5" strokeWidth={1.75} />
          </Button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-1.5">
        {REMOTE_BOTTOM_ICONS.map(({ label, Icon }) => (
          <Button
            key={label}
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            className="size-10 rounded-2xl text-muted-foreground hover:text-foreground"
          >
            <Icon className="size-5" strokeWidth={1.75} />
          </Button>
        ))}
        <div aria-hidden="true" className="my-1 h-px w-6 bg-border" />
        {SOCIAL_LINKS.map(({ label, href, icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className={buttonVariants({
              variant: "ghost",
              size: "icon",
              className: "size-10 rounded-2xl text-muted-foreground hover:text-foreground",
            })}
          >
            {icon}
          </a>
        ))}
      </div>
    </aside>
  );
}

function Navigation({
  loggedIn,
  onNavigate,
  dark,
  onToggleTheme,
}: {
  loggedIn: boolean;
  onNavigate: (path: string) => void;
  dark: boolean;
  onToggleTheme: () => void;
}) {
  return (
    <nav aria-label="네비게이션" className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant="ghost"
          aria-label="홈"
          onClick={() => onNavigate("/")}
          className="gap-2 text-sm font-normal"
        >
          <Home className="size-6" strokeWidth={1.75} />
          <span>kivi</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          aria-label="타이타닉"
          onClick={() => onNavigate("/titanic")}
          className="gap-2 text-sm font-normal"
        >
          <TitanicIcon className="size-6" />
          <span>타이타닉</span>
        </Button>
      </div>

      <div className="flex items-center gap-1">
        {loggedIn ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => onNavigate("/chat")}
            className="gap-2 text-sm font-normal"
          >
            <User className="size-6" strokeWidth={1.75} />
            <span>내비서</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            onClick={() => onNavigate("/login")}
            className="gap-2 text-sm font-normal"
          >
            <User className="size-6" strokeWidth={1.75} />
            <span>로그인</span>
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={dark ? "라이트 모드로 전환" : "다크 모드로 전환"}
          onClick={onToggleTheme}
        >
          {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </Button>
      </div>
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const loggedIn = useAppStore((state) => state.loggedIn);
  const dark = useAppStore((state) => state.dark);
  const toggleDark = useAppStore((state) => state.toggleDark);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <div className="min-h-svh bg-background text-foreground">
      <Remote onHome={() => router.push("/")} />
      <div
        className={`mx-auto flex w-full max-w-6xl flex-col py-6 pr-6 pl-24 md:py-8 md:pr-10 xl:px-10 ${pathname === "/chat" && loggedIn ? "h-svh" : "min-h-svh"}`}
      >
        <Navigation
          loggedIn={loggedIn}
          onNavigate={(path) => router.push(path)}
          dark={dark}
          onToggleTheme={toggleDark}
        />
        {children}
      </div>
    </div>
  );
}
