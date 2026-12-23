import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import type { RobotGear, RobotItem, RobotPalette } from "@/components/agent-robot";
import { HqBuilding, SpaceTraffic, cardCenterPercent, isRightFloor } from "@/components/hq-building";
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

// 본사는 4층, 작업빌딩은 팀원 4개 층 + 프로젝트실이라 5층이다. 옥상은 그 위 칸이다.
const HQ_ROOF_LEVEL = AGENTS.length + 1;

type TeamAgent = {
  id: string;
  name: string;
  role: string;
  room: string;
  palette: RobotPalette;
  gear: RobotGear;
  item: RobotItem;
};

// 작업빌딩 1~4층의 에이전트. 화면에만 쓰는 임시 데이터다.
const TEAM_AGENTS: TeamAgent[] = [
  {
    id: "team-aa",
    name: "권하늘",
    role: "AA 아키텍트",
    room: "설계실",
    palette: { main: "#0ea5e9", light: "#7dd3fc", dark: "#0369a1" },
    gear: "antenna",
    item: "clipboard",
  },
  {
    id: "team-dba",
    name: "임소정",
    role: "DBA DB 관리자",
    room: "DB 서버실",
    palette: { main: "#eab308", light: "#fde047", dark: "#a16207" },
    gear: "dish",
    item: "cube",
  },
  {
    id: "team-dev",
    name: "박다미",
    role: "DEV 서버 개발자",
    room: "서버 개발실",
    palette: { main: "#10b981", light: "#6ee7b7", dark: "#047857" },
    gear: "propeller",
    item: "chart",
  },
  {
    id: "team-fe",
    name: "김민지",
    role: "FE 프론트 엔지니어",
    room: "화면 개발실",
    palette: { main: "#a855f7", light: "#d8b4fe", dark: "#7e22ce" },
    gear: "bell",
    item: "clipboard",
  },
];

const TEAM_ROOM_LEVEL = TEAM_AGENTS.length + 1;
const TEAM_ROOF_LEVEL = TEAM_ROOM_LEVEL + 1;
const TEAM_PALETTE: RobotPalette = { main: "#f43f5e", light: "#fda4af", dark: "#be123c" };

const NIGHT_SKY =
  "radial-gradient(120% 60% at 50% 0%, #1e1b4b 0%, transparent 60%), radial-gradient(80% 40% at 20% 100%, #0c4a6e55 0%, transparent 70%), #020617";

// 화면 높이에 맞춰 건물 폭을 정해서, 넓은 화면(lg)에서는 두 건물이 스크롤 없이 한 화면에 들어온다.
// 240px은 메뉴·제목·여백 높이, 0.678은 5층 건물의 가로/세로 비율이다.
const BUILDING_SIZE =
  "mx-auto w-full max-w-[600px] md:w-[calc((100svh-240px)*0.678)] md:min-w-[250px] md:max-w-[calc(100%-100px)]";
// 건물 양옆에 카드가 놓일 자리까지 더한 폭
const OFFICE_SIZE = "relative mx-auto mt-2 flex w-full flex-col gap-6 md:block md:max-w-[calc((100svh-240px)*0.678+18rem)] lg:mt-auto";

function averageProgress(tasks: AgentTask[]) {
  if (tasks.length === 0) return 0;
  return Math.round(tasks.reduce((sum, task) => sum + task.progress, 0) / tasks.length);
}

// 중간 화면부터는 카드를 층 반대편 빈자리에 띄워 건물 양쪽에 번갈아 보이고, 좁은 화면에서는 건물 아래에 차례로 쌓는다.
function FloorCardSlot({
  level,
  roofLevel,
  color,
  children,
}: {
  level: number;
  roofLevel: number;
  color: string;
  children: ReactNode;
}) {
  const cardOnLeft = isRightFloor(level);

  return (
    <div
      className={`md:absolute md:w-44 md:-translate-y-1/2 ${cardOnLeft ? "md:left-0" : "md:right-0"}`}
      style={{ top: `${cardCenterPercent(level, roofLevel)}%` }}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1/2 hidden w-6 border-t border-dashed md:block ${cardOnLeft ? "left-full" : "right-full"}`}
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

      <header className="relative flex items-start justify-between gap-2 px-4 pt-3 md:items-center md:px-3 md:py-1.5">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold tracking-widest" style={{ color: agent.palette.light }}>
            {level}F · {agent.room}
          </p>
          <h3 className="flex items-baseline gap-1.5 whitespace-nowrap text-base font-bold text-white md:text-sm">
            {agent.name}
            {agent.href && (
              <ArrowUpRight className="size-4 self-center" style={{ color: agent.palette.light }} />
            )}
            <span className="text-[10px] font-semibold tracking-widest md:hidden" style={{ color: agent.palette.light }}>
              {agent.code}
            </span>
          </h3>
          <p className="text-xs text-slate-400 md:hidden">{agent.motto}</p>
        </div>
        <span className="text-2xl font-bold tabular-nums md:absolute md:right-3 md:bottom-1 md:text-lg" style={{ color: agent.palette.light }}>
          {averageProgress(agent.tasks)}
          <span className="text-sm">%</span>
        </span>
      </header>

      <div className="relative px-4 py-2.5 md:hidden">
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

      <footer className="relative flex items-center justify-between border-t border-white/5 px-4 py-2 text-xs md:hidden">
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

function TeamBuilding() {
  const floors = TEAM_AGENTS.map((agent, index) => ({ ...agent, level: index + 1 }));

  return (
    <section
      aria-labelledby="team-building-title"
      className="relative flex flex-col overflow-hidden rounded-3xl p-4 text-white sm:p-6 lg:p-4"
      style={{ background: NIGHT_SKY }}
    >
      <SpaceTraffic />

      <div className="relative">
        <h2 id="team-building-title" className="text-xl font-bold">
          작업빌딩 · 멀티에이전트 사무실
        </h2>
        <p className="text-xs text-slate-400">2팀 에이전트가 한 층씩 맡아요 · 예시 데이터</p>
      </div>

      <div className={OFFICE_SIZE}>
        <div className={BUILDING_SIZE}>
          <HqBuilding
            sign="작업빌딩"
            label="작업빌딩. 1층부터 4층까지 2팀 에이전트가 한 명씩 일하고, 5층은 팀 프로젝트실, 옥상은 테라스입니다."
            floors={[
              ...floors,
              {
                id: "team",
                level: TEAM_ROOM_LEVEL,
                palette: TEAM_PALETTE,
                gear: "antenna",
                item: "clipboard",
                name: "팀 프로젝트실",
              },
            ]}
          />
        </div>

        <div className="flex flex-col gap-4 md:contents">
          <FloorCardSlot level={TEAM_ROOM_LEVEL} roofLevel={TEAM_ROOF_LEVEL} color={TEAM_PALETTE.light}>
            <Link
              href={TEAM_OFFICE_PATH}
              className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <div
                className="rounded-2xl border border-white/10 bg-slate-900/85 px-4 py-3 backdrop-blur md:px-3 md:py-1.5 transition group-hover:-translate-y-1 group-hover:border-white/30 group-hover:bg-slate-900"
                style={{ borderLeft: `3px solid ${TEAM_PALETTE.main}` }}
              >
                <p className="text-[10px] font-semibold tracking-widest" style={{ color: TEAM_PALETTE.light }}>
                  {TEAM_ROOM_LEVEL}F · 팀 프로젝트실
                </p>
                <h3 className="flex items-center gap-1.5 whitespace-nowrap text-base font-bold text-white md:text-sm">
                  우리 팀 사무실
                  <ArrowUpRight className="size-4" style={{ color: TEAM_PALETTE.light }} />
                </h3>
                <p className="text-xs text-slate-400 md:hidden">팀원들이 모여 프로젝트를 하는 층이에요 · 눌러서 들어가기</p>
              </div>
            </Link>
          </FloorCardSlot>

          {[...floors].reverse().map((agent) => (
            <FloorCardSlot key={agent.id} level={agent.level} roofLevel={TEAM_ROOF_LEVEL} color={agent.palette.light}>
              <div
                className="rounded-2xl border border-white/10 bg-slate-900/85 px-4 py-3 backdrop-blur md:px-3 md:py-1.5"
                style={{ borderLeft: `3px solid ${agent.palette.main}` }}
              >
                <p className="text-[10px] font-semibold tracking-widest" style={{ color: agent.palette.light }}>
                  {agent.level}F · {agent.room}
                </p>
                <div className="md:flex md:items-baseline md:gap-1.5">
                  <h3 className="text-base font-bold whitespace-nowrap text-white md:text-sm">{agent.name}</h3>
                  <p className="text-xs text-slate-400 md:truncate">{agent.role}</p>
                </div>
              </div>
            </FloorCardSlot>
          ))}
        </div>
      </div>
    </section>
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
    <main className="mt-4 flex flex-col gap-4 pb-6 xl:relative xl:left-1/2 xl:w-[min(100vw-13rem,1480px)] xl:-translate-x-1/2">
      <h1 className="text-xl font-semibold">관리자 페이지</h1>

      <div className="grid gap-4 lg:grid-cols-2">
        <section
          aria-labelledby="agent-office-title"
          className="relative flex flex-col overflow-hidden rounded-3xl p-4 text-white sm:p-6 lg:p-4"
          style={{ background: NIGHT_SKY }}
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

          <div className={OFFICE_SIZE}>
            <div className={BUILDING_SIZE}>
              <HqBuilding
                sign="KIVI HQ"
                label="KIVI 본사 건물. 1층 로비부터 4층 회의실까지 층마다 구역이 나뉘어 있고 에이전트 2~3명이 일하며, 옥상은 테라스입니다."
                floors={floors.map(({ agent, level }) => ({
                  id: agent.id,
                  level,
                  palette: agent.palette,
                  gear: agent.gear,
                  item: agent.item,
                  name: agent.name,
                  href: agent.href,
                }))}
              />
            </div>

            <div className="flex flex-col gap-4 md:contents">
              <FloorCardSlot level={HQ_ROOF_LEVEL} roofLevel={HQ_ROOF_LEVEL} color="#cbd5e1">
                <div className="rounded-2xl border border-white/10 bg-slate-900/85 p-4 backdrop-blur md:px-3 md:py-1.5">
                  <p className="text-[10px] font-semibold tracking-widest text-slate-300">RF · 옥상 테라스 관제실</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 md:mt-0.5">
                    {[
                      { label: "에이전트", value: AGENTS.length },
                      { label: "진행 중", value: inProgress },
                      { label: "남은 일", value: remaining },
                    ].map(({ label, value }) => (
                      <div key={label} className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 md:border-0 md:bg-transparent md:p-0">
                        <p className="text-2xl font-bold tabular-nums md:text-base md:leading-5">{value}</p>
                        <p className="text-xs whitespace-nowrap text-slate-400 md:text-[10px]">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </FloorCardSlot>

              {topDown.map(({ agent, level, next }) => {
                const card = <FloorInfo agent={agent} level={level} next={next} />;
                return (
                  <FloorCardSlot key={agent.id} level={level} roofLevel={HQ_ROOF_LEVEL} color={agent.palette.light}>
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

        <TeamBuilding />
      </div>
    </main>
  );
}
