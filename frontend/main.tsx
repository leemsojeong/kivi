import { type ReactNode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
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
  Search,
  SquarePlay,
  Sun,
  User,
} from "lucide-react";
import "./index.css";
import { Chat } from "./Chat";
import { Titanic } from "./Titanic";
import { LoginForm } from "@/components/login-form";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Page = "home" | "login" | "chat" | "titanic";

function getPageFromPath(pathname: string, loggedIn: boolean): Page {
  if (pathname === "/login") return "login";
  if (pathname === "/titanic") return "titanic";
  if (pathname === "/chat" && loggedIn) return "chat";
  return "home";
}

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
  onNavigate: (page: Page) => void;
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
          onClick={() => onNavigate("home")}
          className="gap-2 text-sm font-normal"
        >
          <Home className="size-6" strokeWidth={1.75} />
          <span>kivi</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          aria-label="타이타닉"
          onClick={() => onNavigate("titanic")}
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
            onClick={() => onNavigate("chat")}
            className="gap-2 text-sm font-normal"
          >
            <User className="size-6" strokeWidth={1.75} />
            <span>내비서</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            onClick={() => onNavigate("login")}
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

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [page, setPage] = useState<Page>(() =>
    getPageFromPath(window.location.pathname, false)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    function handlePopState() {
      setPage(getPageFromPath(window.location.pathname, loggedIn));
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [loggedIn]);

  function navigate(nextPage: Page) {
    const targetPath =
      nextPage === "login"
        ? "/login"
        : nextPage === "titanic"
          ? "/titanic"
          : nextPage === "chat"
            ? "/chat"
            : "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, "", targetPath);
    }
    setPage(nextPage);
  }

  async function handleLogin(email: string, password: string) {
    let response: Response;
    try {
      response = await fetch("http://127.0.0.1:8080/login", {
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
    navigate("chat");
  }

  let content: ReactNode;
  if (page === "login") {
    content = (
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-sm">
          <LoginForm onLogin={handleLogin} />
        </div>
      </div>
    );
  } else if (page === "titanic") {
    content = <Titanic />;
  } else if (page === "chat" && loggedIn) {
    content = (
      <main style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, width: "100%", maxWidth: 760, marginInline: "auto", fontFamily: "system-ui, sans-serif" }}>
        <h1>내비서</h1>
        <Chat />
      </main>
    );
  } else {
    content = (
      <>
        <section aria-label="히어로" className="mt-8 flex flex-col items-center gap-3 py-10 text-center">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">kivi</h1>
          <p className="text-base text-muted-foreground md:text-lg">
            데이터로 배우고, 질문으로 답을 찾는 나만의 학습 공간
          </p>
        </section>
        <div className="mx-auto mt-4 w-full max-w-lg">
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label="search"
              placeholder="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="h-11 rounded-xl border-foreground/50 bg-background pl-10 text-sm"
            />
          </div>
        </div>
        <main className="mt-6 flex flex-col gap-5">
          <section
            aria-label="메인 배너 영역"
            className="relative h-48 w-full overflow-hidden border border-foreground/50 bg-background md:h-60"
          >
            <svg
              aria-hidden="true"
              className="absolute inset-0 size-full text-foreground/45"
              preserveAspectRatio="none"
              viewBox="0 0 100 100"
            >
              <line
                x1="0"
                y1="0"
                x2="100"
                y2="100"
                stroke="currentColor"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="100"
                y1="0"
                x2="0"
                y2="100"
                stroke="currentColor"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </section>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-[1.35fr_1fr]">
            <section
              aria-label="메인 콘텐츠 영역"
              className="min-h-80 border border-foreground/50 bg-background p-4 md:min-h-[520px]"
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h4 style={{ margin: 0 }}>Quiz 01. 타이타닉호에 탄 승객은 총 몇 명인가요?</h4>

                <button
                  type="button"
                  style={{
                    background: "transparent",
                    border: "1px solid currentColor",
                    color: "inherit",
                    padding: "4px 8px",
                    whiteSpace: "nowrap",
                    cursor: "pointer",
                  }}
                >
                  정답 확인
                </button>
              </div>
            </section>

            <aside
              aria-label="항목 목록"
              className="min-h-80 border border-foreground/50 bg-background p-3 md:min-h-[520px]"
            >
              <ul className="space-y-1 text-sm text-foreground">
                <li>Item One</li>
                <li>Item Two</li>
                <li>Item Three</li>
              </ul>
            </aside>
          </div>
        </main>
      </>
    );
  }

  return (
    <div className="min-h-svh bg-background text-foreground">
      <Remote onHome={() => navigate("home")} />
      <div
        className={`mx-auto flex w-full max-w-6xl flex-col py-6 pr-6 pl-24 md:py-8 md:pr-10 xl:px-10 ${page === "chat" ? "h-svh" : "min-h-svh"}`}
      >
        <Navigation
          loggedIn={loggedIn}
          onNavigate={navigate}
          dark={dark}
          onToggleTheme={() => setDark((value) => !value)}
        />
        {content}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
