import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import type { RobotGear, RobotItem, RobotPalette } from "@/components/agent-robot";
import { HqBuilding, SpaceTraffic, levelCenterPercent } from "@/components/hq-building";
import { LiveClock } from "@/components/live-clock";
import { TEAM_OFFICE_PATH } from "@/lib/api";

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
  room: string;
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
    room: "로비 · 요청 접수",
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
    room: "데이터 센터",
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
    name: "오행",
    code: "ML",
    motto: "숫자 속 의미를 찾아요",
    room: "분석실 · 오픈 오피스",
    palette: { main: "#f97316", light: "#fdba74", dark: "#c2410c" },
    gear: "bell",
    item: "chart",
    tasks: [
      { label: "모델 돌리기", status: "진행", progress: 35 },
      { label: "보고에 넘김", status: "대기", progress: 0 },
    ],
    href: "/admin/ohaeng",
  },
  {
    id: "mail",
    name: "메일 관리자",
    code: "MAIL",
    motto: "들어온 메일을 챙겨요 · 눌러서 메일 관리",
    room: "회의실 · 우편함",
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

const TEAM_LEVEL = 5;
const ROOF_LEVEL = 6;

// 5층은 에이전트가 아니라 팀원들이 쓰는 층이다.
const TEAM_PALETTE: RobotPalette = { main: "#eab308", light: "#fde047", dark: "#a16207" };

function averageProgress(tasks: AgentTask[]) {
  if (tasks.length === 0) return 0;
  return Math.round(tasks.reduce((sum, task) => sum + task.progress, 0) / tasks.length);
}

// 넓은 화면에서는 카드를 해당 층 높이에 맞춰 띄우고, 좁은 화면에서는 건물 아래에 차례로 쌓는다.
function FloorCardSlot({ level, color, children }: { level: number; color: string; children: ReactNode }) {
  return (
    <div className="relative md:absolute md:inset-x-0 md:-translate-y-1/2" style={{ top: `${levelCenterPercent(level)}%` }}>
      <span
        aria-hidden="true"
        className="absolute right-full top-1/2 hidden w-6 border-t border-dashed md:block"
        style={{ borderColor: color }}
      />
      {children}
    </div>
  );
}

function FloorInfo({ agent, level, next }: { agent: Agent; level: number; next: Agent | null }) {
  const working = agent.tasks.some((task) => task.status === "진행");

  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/85 backdrop-blur ${
        agent.href
          ? "transition group-hover:-translate-y-1 group-hover:border-white/30 group-hover:bg-slate-900"
          : ""
      }`}
      style={{ borderLeft: `3px solid ${agent.palette.main}` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-40 opacity-20"
        style={{ background: `radial-gradient(100% 60% at 0% 30%, ${agent.palette.main}, transparent)` }}
      />

      <header className="relative flex items-start justify-between px-4 pt-3">
        <div>
          <p className="text-[10px] font-semibold tracking-widest" style={{ color: agent.palette.light }}>
            {level}F · {agent.room}
          </p>
          <h3 className="flex items-baseline gap-1.5 text-base font-bold text-white">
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
        <span className="text-2xl font-bold tabular-nums" style={{ color: agent.palette.light }}>
          {averageProgress(agent.tasks)}
          <span className="text-sm">%</span>
        </span>
      </header>

      <div className="relative px-4 py-2.5">
        <ul className="flex flex-col gap-3">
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

      <footer className="relative flex items-center justify-between border-t border-white/5 px-4 py-2 text-xs">
        <span className="flex items-center gap-1.5 text-slate-400">
          <span
            className={`size-2 rounded-full ${working ? "animate-pulse" : ""}`}
            style={{ backgroundColor: working ? agent.palette.light : "#475569" }}
          />
          {working ? "근무 중" : "대기 중"}
        </span>
        {next !== null ? (
          <span className="flex items-center gap-1 text-slate-400">
            <ArrowUp className="size-3.5" />
            윗층 <span style={{ color: next.palette.light }}>{next.name}</span>에게 넘김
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
  // 1층이 첫 단계다. 카드는 건물처럼 위층부터 보여 준다.
  const floors = AGENTS.map((agent, index) => ({ agent, level: index + 1, next: AGENTS[index + 1] ?? null }));
  const topDown = [...floors].reverse();

  return (
    <main className="mt-4 flex flex-col gap-4 pb-6">
      <h1 className="text-xl font-semibold">관리자 페이지</h1>

      <section
        aria-labelledby="agent-office-title"
        className="relative overflow-hidden rounded-3xl p-4 text-white sm:p-6"
        style={{
          background:
            "radial-gradient(120% 60% at 50% 0%, #1e1b4b 0%, transparent 60%), radial-gradient(80% 40% at 20% 100%, #0c4a6e55 0%, transparent 70%), #020617",
        }}
      >
        <SpaceTraffic />

        <div className="relative flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="agent-office-title" className="text-xl font-bold">
              KIVI 본사 · 멀티에이전트 사무실
            </h2>
            <p className="text-xs text-slate-400">1층에서 받은 일이 위층으로 올라가요 · 예시 데이터</p>
          </div>
          <span className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
            LIVE
            <span className="text-slate-300">
              <LiveClock />
            </span>
          </span>
        </div>

        <div className="relative mt-2 grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="mx-auto w-full max-w-[600px]">
            <HqBuilding
              floors={[
                ...floors.map(({ agent, level }) => ({
                  id: agent.id,
                  level,
                  palette: agent.palette,
                  gear: agent.gear,
                  item: agent.item,
                  name: agent.name,
                  href: agent.href,
                })),
                {
                  id: "team",
                  level: TEAM_LEVEL,
                  palette: TEAM_PALETTE,
                  gear: "antenna",
                  item: "clipboard",
                  name: "팀 프로젝트실",
                },
              ]}
            />
          </div>

          <div className="relative flex flex-col gap-4 md:block">
            <FloorCardSlot level={ROOF_LEVEL} color="#cbd5e1">
              <div className="rounded-2xl border border-white/10 bg-slate-900/85 p-4 backdrop-blur">
                <p className="text-[10px] font-semibold tracking-widest text-slate-300">RF · 옥상 테라스 관제실</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    { label: "에이전트", value: AGENTS.length },
                    { label: "진행 중", value: inProgress },
                    { label: "남은 일", value: remaining },
                  ].map(({ label, value }) => (
                    <div key={label} className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2">
                      <p className="text-2xl font-bold tabular-nums">{value}</p>
                      <p className="text-xs text-slate-400">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </FloorCardSlot>

            <FloorCardSlot level={TEAM_LEVEL} color={TEAM_PALETTE.light}>
              <Link
                href={TEAM_OFFICE_PATH}
                className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <div
                  className="rounded-2xl border border-white/10 bg-slate-900/85 px-4 py-3 backdrop-blur transition group-hover:-translate-y-1 group-hover:border-white/30 group-hover:bg-slate-900"
                  style={{ borderLeft: `3px solid ${TEAM_PALETTE.main}` }}
                >
                  <p className="text-[10px] font-semibold tracking-widest" style={{ color: TEAM_PALETTE.light }}>
                    {TEAM_LEVEL}F · 팀 프로젝트실
                  </p>
                  <h3 className="flex items-center gap-1.5 text-base font-bold text-white">
                    우리 팀 사무실
                    <ArrowUpRight className="size-4" style={{ color: TEAM_PALETTE.light }} />
                  </h3>
                  <p className="text-xs text-slate-400">팀원들이 모여 프로젝트를 하는 층이에요 · 눌러서 들어가기</p>
                </div>
              </Link>
            </FloorCardSlot>

            {topDown.map(({ agent, level, next }) => {
              const card = <FloorInfo agent={agent} level={level} next={next} />;
              return (
                <FloorCardSlot key={agent.id} level={level} color={agent.palette.light}>
                  {agent.href ? (
                    <Link
                      href={agent.href}
                      aria-label={`${agent.name} - 관리 페이지로 이동`}
                      className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                    >
                      {card}
                    </Link>
                  ) : (
                    card
                  )}
                </FloorCardSlot>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
