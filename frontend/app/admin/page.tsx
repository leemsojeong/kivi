import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  AgentRobot,
  type RobotGear,
  type RobotItem,
  type RobotPalette,
} from "@/components/agent-robot";
import { LiveClock } from "@/components/live-clock";

type TaskStatus = "진행" | "대기" | "완료";

type AgentTask = {
  label: string;
  status: TaskStatus;
  progress: number;
};

type Agent = {
  id: string;
  name: string;
  code: string;
  motto: string;
  palette: RobotPalette;
  gear: RobotGear;
  item: RobotItem;
  tasks: AgentTask[];
  href?: string;
};

// 임시 카드용 예시 데이터. 실제 에이전트가 생기면 백엔드 응답으로 바꾼다.
const AGENTS: Agent[] = [
  {
    id: "plan",
    name: "기획 담당",
    code: "PLAN",
    motto: "할 일을 쪼개서 나눠 줘요",
    palette: { main: "#3b82f6", light: "#93c5fd", dark: "#1d4ed8" },
    gear: "antenna",
    item: "clipboard",
    tasks: [
      { label: "요청 정리", status: "완료", progress: 100 },
      { label: "데이터에 넘김", status: "진행", progress: 60 },
    ],
  },
  {
    id: "data",
    name: "데이터 담당",
    code: "DATA",
    motto: "자료를 모으고 다듬어요",
    palette: { main: "#22c55e", light: "#86efac", dark: "#15803d" },
    gear: "dish",
    item: "cube",
    tasks: [
      { label: "자료 수집", status: "진행", progress: 75 },
      { label: "분석에 넘김", status: "대기", progress: 0 },
    ],
  },
  {
    id: "analysis",
    name: "분석 담당",
    code: "ML",
    motto: "숫자 속 의미를 찾아요",
    palette: { main: "#f97316", light: "#fdba74", dark: "#c2410c" },
    gear: "bell",
    item: "chart",
    tasks: [
      { label: "모델 돌리기", status: "진행", progress: 35 },
      { label: "보고에 넘김", status: "대기", progress: 0 },
    ],
  },
  {
    id: "mail",
    name: "메일 관리자",
    code: "MAIL",
    motto: "들어온 메일을 챙겨요 · 눌러서 메일 관리",
    palette: { main: "#ec4899", light: "#f9a8d4", dark: "#be185d" },
    gear: "propeller",
    item: "envelope",
    tasks: [
      { label: "받은 메일 확인", status: "대기", progress: 0 },
      { label: "답장 알림", status: "대기", progress: 0 },
    ],
    href: "/admin/mail",
  },
];

const STATUS_STYLE: Record<TaskStatus, string> = {
  진행: "bg-sky-500/15 text-sky-300",
  대기: "bg-slate-500/20 text-slate-400",
  완료: "bg-emerald-500/15 text-emerald-300",
};

function averageProgress(tasks: AgentTask[]) {
  if (tasks.length === 0) return 0;
  return Math.round(tasks.reduce((sum, task) => sum + task.progress, 0) / tasks.length);
}

function AgentCard({ agent, next, index }: { agent: Agent; next: Agent | null; index: number }) {
  const working = agent.tasks.some((task) => task.status === "진행");

  return (
    <article
      className={`relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 ${
        agent.href
          ? "transition group-hover:-translate-y-1 group-hover:border-white/30 group-hover:bg-slate-900"
          : ""
      }`}
      style={{ borderTop: `3px solid ${agent.palette.main}` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-25"
        style={{ background: `radial-gradient(60% 100% at 30% 0%, ${agent.palette.main}, transparent)` }}
      />

      <header className="relative flex items-start justify-between px-5 pt-4">
        <div>
          <h3 className="flex items-baseline gap-1.5 text-lg font-bold text-white">
            {agent.name}
            {agent.href && (
              <ArrowUpRight className="size-4 self-center" style={{ color: agent.palette.light }} />
            )}
            <span className="text-[10px] font-semibold tracking-widest" style={{ color: agent.palette.light }}>
              {agent.code}
            </span>
          </h3>
          <p className="text-xs text-slate-400">{agent.motto}</p>
        </div>
        <span className="text-3xl font-bold tabular-nums" style={{ color: agent.palette.light }}>
          {averageProgress(agent.tasks)}
          <span className="text-sm">%</span>
        </span>
      </header>

      <div className="relative grid flex-1 grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-center gap-3 px-4 pb-2">
        <div className="aspect-[124/156] w-full max-w-40">
          <AgentRobot
            id={agent.id}
            palette={agent.palette}
            gear={agent.gear}
            item={agent.item}
            delay={index * 0.4}
          />
        </div>

        <ul className="flex flex-col gap-4">
          {agent.tasks.map((task) => (
            <li key={task.label} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-100">{task.label}</span>
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[task.status]}`}>
                  {task.status}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${task.progress}%`, backgroundColor: agent.palette.main }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <footer className="relative flex items-center justify-between border-t border-white/5 px-5 py-2.5 text-xs">
        <span className="flex items-center gap-1.5 text-slate-400">
          <span
            className={`size-2 rounded-full ${working ? "animate-pulse" : ""}`}
            style={{ backgroundColor: working ? agent.palette.light : "#475569" }}
          />
          {working ? "근무 중" : "대기 중"}
        </span>
        {next !== null ? (
          <span className="flex items-center gap-1 text-slate-400">
            <ArrowRight className="size-3.5" />
            <span style={{ color: next.palette.light }}>{next.name}</span>에게 넘김
          </span>
        ) : (
          <span className="text-slate-500">마지막 단계</span>
        )}
      </footer>
    </article>
  );
}

export default function AdminPage() {
  const tasks = AGENTS.flatMap((agent) => agent.tasks);
  const inProgress = tasks.filter((task) => task.status === "진행").length;
  const remaining = tasks.filter((task) => task.status !== "완료").length;

  return (
    <main className="mt-4 flex flex-col gap-4 pb-6">
      <h1 className="text-xl font-semibold">관리자 페이지</h1>

      <section
        aria-labelledby="agent-office-title"
        className="relative overflow-hidden rounded-3xl bg-slate-950 p-4 text-white sm:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="relative flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="agent-office-title" className="text-xl font-bold">
              멀티에이전트 사무실
            </h2>
            <p className="text-xs text-slate-400">에이전트끼리 일을 주고받는 곳 · 예시 데이터</p>
          </div>
          <span className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
            LIVE
            <span className="text-slate-300">
              <LiveClock />
            </span>
          </span>
        </div>

        <div className="relative mt-4 grid grid-cols-3 gap-3">
          {[
            { label: "에이전트", value: AGENTS.length },
            { label: "진행 중", value: inProgress },
            { label: "남은 일", value: remaining },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3">
              <p className="text-2xl font-bold tabular-nums">{value}</p>
              <p className="text-xs text-slate-400">{label}</p>
            </div>
          ))}
        </div>

        <div className="relative mt-4 grid gap-4 md:grid-cols-2">
          {AGENTS.map((agent, index) => {
            const card = <AgentCard agent={agent} next={AGENTS[index + 1] ?? null} index={index} />;
            return agent.href ? (
              <Link
                key={agent.id}
                href={agent.href}
                aria-label={`${agent.name} - 메일 관리 페이지로 이동`}
                className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                {card}
              </Link>
            ) : (
              <div key={agent.id} className="h-full">{card}</div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
