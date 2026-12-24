"use client";

import { type ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AtSign,
  BookOpen,
  Bot,
  Camera,
  CodeXml,
  Globe,
  GraduationCap,
  Grid2x2,
  Home,
  Mail,
  Moon,
  SquarePlay,
  Sun,
  User,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ContactMailButton } from "@/components/contact-mail-dialog";
import { OfficeUserPopover } from "@/components/office-user-popover";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { OFFICE_PATH, SETUP_PATH, TEAM_BUILDING_PATH, TEAM_OFFICE_PATH } from "@/lib/api";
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

function DevToolIcon({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0">
      {children}
    </svg>
  );
}

const DEV_TOOL_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com",
    icon: (
      <DevToolIcon>
        <path
          fill="currentColor"
          d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.58v-2.03c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3"
        />
      </DevToolIcon>
    ),
  },
  {
    label: "Cloudflare",
    href: "https://www.cloudflare.com",
    icon: (
      <DevToolIcon>
        <path fill="#F38020" d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
      </DevToolIcon>
    ),
  },
  {
    label: "Vercel",
    href: "https://vercel.com",
    icon: (
      <DevToolIcon>
        <path fill="currentColor" d="M12 2 23 21H1Z" />
      </DevToolIcon>
    ),
  },
  {
    label: "Neon",
    href: "https://neon.com",
    icon: (
      <DevToolIcon>
        <path
          fill="none"
          stroke="#00E599"
          strokeWidth={2.5}
          strokeLinejoin="round"
          d="M4 4h16v11l-8-7v12H4Z"
        />
      </DevToolIcon>
    ),
  },
  {
    label: "Docker",
    href: "https://www.docker.com",
    icon: (
      <DevToolIcon>
        <g fill="#2496ED">
          <path d="M1.5 12h19c.6-1.4 1.6-2 2.8-1.9-.3 1.3-1.1 2.1-2.3 2.4C19.6 18 15.4 21 9.8 21 4.8 21 2 17.6 1.5 12Z" />
          <rect x="3.5" y="8.6" width="2.6" height="2.6" />
          <rect x="6.6" y="8.6" width="2.6" height="2.6" />
          <rect x="9.7" y="8.6" width="2.6" height="2.6" />
          <rect x="12.8" y="8.6" width="2.6" height="2.6" />
          <rect x="6.6" y="5.5" width="2.6" height="2.6" />
          <rect x="9.7" y="5.5" width="2.6" height="2.6" />
          <rect x="12.8" y="5.5" width="2.6" height="2.6" />
          <rect x="12.8" y="2.4" width="2.6" height="2.6" />
        </g>
      </DevToolIcon>
    ),
  },
  {
    label: "Kubernetes",
    href: "https://kubernetes.io",
    icon: (
      <DevToolIcon>
        <path
          fill="#326CE5"
          d="M12 2 20.21 5.95 22.24 14.84 16.56 21.96H7.44L1.76 14.84 3.79 5.95Z"
        />
        <g fill="none" stroke="#fff" strokeWidth={1.4} strokeLinecap="round">
          <circle cx="12" cy="12.5" r="3.3" />
          <path d="M12 12.5V6M12 12.5l5.08-4.05M12 12.5l6.34 1.45M12 12.5l2.82 5.86M12 12.5l-2.82 5.86M12 12.5l-6.34 1.45M12 12.5 6.92 8.45" />
        </g>
      </DevToolIcon>
    ),
  },
  {
    label: "AWS",
    href: "https://aws.amazon.com",
    icon: (
      <DevToolIcon>
        <text
          x="12"
          y="13"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="700"
          fill="currentColor"
          fontFamily="Arial, sans-serif"
        >
          aws
        </text>
        <g fill="none" stroke="#FF9900" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 16c5 3 11.5 3 16.5 0" />
          <path d="M17.8 15.2 20 16l-.6 2.2" />
        </g>
      </DevToolIcon>
    ),
  },
];

function DevToolsPopover() {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="코드"
            className="size-10 rounded-2xl [@media(max-height:760px)]:size-8 text-muted-foreground hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          />
        }
      >
        <CodeXml className="size-5" strokeWidth={1.75} />
      </PopoverTrigger>
      <PopoverContent side="right" align="start" sideOffset={12} className="w-56 gap-1 rounded-2xl p-3">
        <PopoverTitle className="px-2 pb-1 text-xs font-semibold text-muted-foreground">
          개발 도구
        </PopoverTitle>
        {DEV_TOOL_LINKS.map(({ label, href, icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-muted"
          >
            {icon}
            <span>{label}</span>
          </a>
        ))}
      </PopoverContent>
    </Popover>
  );
}

function Remote({ onHome, showUserButton }: { onHome: () => void; showUserButton: boolean }) {
  return (
    <aside
      aria-label="리모컨"
      className="fixed top-4 bottom-4 left-4 z-40 flex w-14 flex-col items-center justify-between overflow-y-auto rounded-full border border-border bg-background/95 py-2 shadow-xs"
    >
      <div className="flex flex-col items-center gap-1.5 [@media(max-height:760px)]:gap-1">
        {REMOTE_TOP_ICONS.map(({ label, Icon, active }) =>
          label === "코드" ? (
            <DevToolsPopover key={label} />
          ) : (
          <Button
            key={label}
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            onClick={active ? onHome : undefined}
            className={
              active
                ? "size-10 rounded-2xl [@media(max-height:760px)]:size-8 bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/20"
                : "size-10 rounded-2xl [@media(max-height:760px)]:size-8 text-muted-foreground hover:text-foreground"
            }
          >
            <Icon className="size-5" strokeWidth={1.75} />
          </Button>
          )
        )}
        {showUserButton && <OfficeUserPopover />}
      </div>

      <div className="flex flex-col items-center gap-1.5 [@media(max-height:760px)]:gap-1">
        {REMOTE_BOTTOM_ICONS.map(({ label, Icon }) => (
          <Button
            key={label}
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            className="size-10 rounded-2xl [@media(max-height:760px)]:size-8 text-muted-foreground hover:text-foreground"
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
              className: "size-10 rounded-2xl [@media(max-height:760px)]:size-8 text-muted-foreground hover:text-foreground",
            })}
          >
            {icon}
          </a>
        ))}
      </div>
    </aside>
  );
}

function LauncherIcon({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className="size-9">
      {children}
    </svg>
  );
}

const LAUNCHER_ITEMS = [
  {
    label: "로그인",
    path: "/login",
    icon: (
      <LauncherIcon>
        <path d="M10 14v-4a6 6 0 0 1 12 0v4" fill="none" stroke="#94a3b8" strokeWidth={3} strokeLinecap="round" />
        <rect x="6" y="13" width="20" height="16" rx="4" fill="#3b82f6" />
        <rect x="6" y="13" width="20" height="6" rx="3" fill="#60a5fa" />
        <circle cx="16" cy="20.5" r="2.2" fill="#fff" />
        <path d="M16 21.5v3.5" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
      </LauncherIcon>
    ),
  },
  {
    label: "피처작업",
    path: "/feature",
    icon: (
      <LauncherIcon>
        <rect x="11" y="7" width="3" height="7" rx="0.5" fill="#f59e0b" />
        <rect x="16" y="7" width="3" height="7" rx="0.5" fill="#f59e0b" />
        <rect x="11" y="7" width="3" height="1.6" fill="#1f2937" />
        <rect x="16" y="7" width="3" height="1.6" fill="#1f2937" />
        <rect x="8" y="13" width="16" height="5" rx="1" fill="#f8fafc" stroke="#cbd5e1" strokeWidth={0.8} />
        <path d="M3 18h26l-3.5 6.5H6.5Z" fill="#1e3a8a" />
        <path d="M3 18h26l-.8 1.6H3.8Z" fill="#dc2626" />
        <path
          d="M2 27q2.5-2 5 0t5 0 5 0 5 0 5 0 3 0"
          fill="none"
          stroke="#38bdf8"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </LauncherIcon>
    ),
  },
  {
    label: "재미사주",
    path: "/saju",
    icon: (
      <LauncherIcon>
        <circle cx="16" cy="14" r="10" fill="#8b5cf6" />
        <circle cx="16" cy="14" r="10" fill="none" stroke="#c4b5fd" strokeWidth={1} />
        <path d="M11 9.5a6 6 0 0 1 4-2.3" fill="none" stroke="#ede9fe" strokeWidth={1.8} strokeLinecap="round" />
        <path d="m19 12 .8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8Z" fill="#fde68a" />
        <path d="M9 24h14l-1.5 5h-11Z" fill="#b45309" />
        <rect x="8" y="23" width="16" height="2.2" rx="1.1" fill="#d97706" />
      </LauncherIcon>
    ),
  },
];

const LOGOUT_ICON = (
  <LauncherIcon>
    <path d="M10 14v-4a6 6 0 0 1 11.5-2.4" fill="none" stroke="#94a3b8" strokeWidth={3} strokeLinecap="round" />
    <rect x="6" y="13" width="20" height="16" rx="4" fill="#f97316" />
    <rect x="6" y="13" width="20" height="6" rx="3" fill="#fb923c" />
    <circle cx="16" cy="20.5" r="2.2" fill="#fff" />
    <path d="M16 21.5v3.5" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
  </LauncherIcon>
);

function Launcher({
  loggedIn,
  onNavigate,
  onLogout,
}: {
  loggedIn: boolean;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const items = LAUNCHER_ITEMS.map((item) =>
    loggedIn && item.path === "/login" ? { ...item, label: "로그아웃", icon: LOGOUT_ICON } : item
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="런처"
            className="aria-expanded:bg-muted"
          />
        }
      >
        <Grid2x2 className="size-5" />
      </PopoverTrigger>
      <PopoverContent side="bottom" align="end" sideOffset={8} className="w-auto rounded-2xl p-3">
        <div className="grid grid-cols-3 gap-1">
          {items.map(({ label, path, icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setOpen(false);
                if (loggedIn && path === "/login") {
                  onLogout();
                  return;
                }
                onNavigate(path);
              }}
              className="flex w-24 flex-col items-center gap-2 rounded-xl px-3 py-3 text-xs hover:bg-muted"
            >
              {icon}
              <span>{label}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Footer() {
  return (
    <footer className="mt-auto pt-16">
      <div className="grid gap-10 border-t border-border pt-10 pb-2 md:grid-cols-[1fr_auto]">
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-2">
          <Home className="size-6" strokeWidth={1.75} />
          <span className="text-lg font-semibold">kivi</span>
        </div>
        <div className="flex items-center gap-1">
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
                className: "text-muted-foreground hover:text-foreground",
              })}
            >
              {icon}
            </a>
          ))}
          <ContactMailButton />
        </div>
        <p className="text-xs text-muted-foreground">© kivi</p>
      </div>

      <div className="flex gap-6 sm:gap-16">
      <nav aria-label="개발 도구">
        <h2 className="mb-3 text-sm font-semibold">개발 도구</h2>
        <ul className="flex flex-col gap-1">
          {DEV_TOOL_LINKS.map(({ label, href, icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 py-1 text-sm text-muted-foreground hover:text-foreground"
              >
                {icon}
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="SNS">
        <h2 className="mb-3 text-sm font-semibold">SNS</h2>
        <ul className="flex flex-col gap-1">
          {SOCIAL_LINKS.map(({ label, href, icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 py-1 text-sm text-muted-foreground hover:text-foreground"
              >
                <span className="flex size-6 items-center justify-center">{icon}</span>
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      </div>
      </div>
    </footer>
  );
}

function Navigation({
  loggedIn,
  officeOnly,
  onNavigate,
  onLogout,
  dark,
  onToggleTheme,
}: {
  loggedIn: boolean;
  officeOnly: boolean;
  onNavigate: (path: string) => void;
  onLogout: () => void;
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
      </div>

      <div className="flex items-center gap-1">
        {loggedIn && !officeOnly && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => onNavigate("/chat")}
            className="gap-2 text-sm font-normal"
          >
            <User className="size-6" strokeWidth={1.75} />
            <span>내비서</span>
          </Button>
        )}
        <Launcher loggedIn={loggedIn} onNavigate={onNavigate} onLogout={onLogout} />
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
  const setLoggedIn = useAppStore((state) => state.setLoggedIn);
  const role = useAppStore((state) => state.role);
  const setupRequired = useAppStore((state) => state.setupRequired);
  const dark = useAppStore((state) => state.dark);
  const toggleDark = useAppStore((state) => state.toggleDark);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);

  // Agent Office 전용 사용자는 Agent Office, 작업빌딩, 5층 팀 프로젝트실, 초기 설정 말고는 들어갈 수 없다.
  // 초기 설정을 마치지 않았으면 초기 설정 화면만 열린다.
  const officeOnly = loggedIn && role === "office";
  const allowedPaths = setupRequired ? [SETUP_PATH] : [OFFICE_PATH, TEAM_BUILDING_PATH, TEAM_OFFICE_PATH, SETUP_PATH];
  const blocked = officeOnly && !allowedPaths.includes(pathname);
  const officeHome = setupRequired ? SETUP_PATH : OFFICE_PATH;

  useEffect(() => {
    if (blocked) router.replace(officeHome);
  }, [blocked, officeHome, router]);

  // 사용자 등록 버튼은 관리자 화면에서 관리자(일반 회원)에게만 보인다.
  const showUserButton = loggedIn && !officeOnly && pathname.startsWith(OFFICE_PATH);
  const fullHeightChat = pathname === "/chat" && loggedIn;

  return (
    <div className="min-h-svh bg-background text-foreground">
      <Remote onHome={() => router.push(officeOnly ? officeHome : "/")} showUserButton={showUserButton} />
      <div
        className={`mx-auto flex w-full max-w-6xl flex-col py-6 pr-6 pl-24 md:py-8 md:pr-10 xl:px-10 ${fullHeightChat ? "h-svh" : "min-h-svh"}`}
      >
        <Navigation
          loggedIn={loggedIn}
          officeOnly={officeOnly}
          onNavigate={(path) => router.push(path)}
          onLogout={() => {
            setLoggedIn(false);
            router.push("/");
          }}
          dark={dark}
          onToggleTheme={toggleDark}
        />
        {blocked ? null : children}
        {!fullHeightChat && <Footer />}
      </div>
    </div>
  );
}
