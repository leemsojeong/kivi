import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Home, Search, User } from "lucide-react";
import "./index.css";
import { Chat } from "./Chat";
import { LoginForm } from "@/components/login-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Page = "home" | "login" | "chat";

function getPageFromPath(pathname: string, loggedIn: boolean): Page {
  if (pathname === "/login") return "login";
  if (pathname === "/chat" && loggedIn) return "chat";
  return "home";
}

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [page, setPage] = useState<Page>(() =>
    getPageFromPath(window.location.pathname, false)
  );
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    function handlePopState() {
      setPage(getPageFromPath(window.location.pathname, loggedIn));
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [loggedIn]);

  function navigate(nextPage: Page) {
    const targetPath =
      nextPage === "login" ? "/login" : nextPage === "chat" ? "/chat" : "/";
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

  if (page === "login") {
    return (
      <div className="flex min-h-svh w-full flex-col p-6 md:p-10">
        <div className="mx-auto w-full max-w-6xl">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="메인 페이지로 이동"
            onClick={() => navigate("home")}
          >
            <Home className="size-6" />
          </Button>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">
            <LoginForm onLogin={handleLogin} />
          </div>
        </div>
      </div>
    );
  }

  if (page === "chat" && loggedIn) {
    return (
      <main style={{ display: "flex", flexDirection: "column", height: "calc(100dvh - 16px)", maxWidth: 760, marginInline: "auto", paddingInline: 12, boxSizing: "border-box", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h1>내비서</h1>
          <Button type="button" variant="ghost" size="icon" aria-label="메인 페이지로 이동" onClick={() => navigate("home")}>
            <Home className="size-5" />
          </Button>
        </div>
        <Chat />
      </main>
    );
  }

  return (
    <div className="min-h-svh bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-col px-6 py-6 md:px-10 md:py-8">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              aria-label="홈"
              onClick={() => navigate("home")}
              className="gap-2 text-base font-medium"
            >
              <Home className="size-7" strokeWidth={1.75} />
              <span>kivi</span>
            </Button>

            {loggedIn ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate("chat")}
                className="gap-2 text-sm font-normal"
              >
                <User className="size-6" strokeWidth={1.75} />
                <span>내비서</span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate("login")}
                className="gap-2 text-sm font-normal"
              >
                <User className="size-6" strokeWidth={1.75} />
                <span>로그인</span>
              </Button>
            )}
          </div>

          <div className="mx-auto w-full max-w-lg">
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
        </header>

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
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
