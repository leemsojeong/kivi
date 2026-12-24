"use client";

import { useRef, useState } from "react";
import { ArrowUp, ZoomIn } from "lucide-react";
import type { RobotGear, RobotItem, RobotPalette } from "@/components/agent-robot";
import { BUILDING_SIZE, FloorCardSlot, NIGHT_SKY, OFFICE_SIZE } from "@/components/building-frame";
import {
  FloorDetail,
  STATUS_STYLE,
  averageProgress,
  measureFloor,
  type AgentTask,
  type DetailAgent,
  type ZoomBox,
} from "@/components/floor-detail";
import { HQ_LAYOUT, HqBuilding, SpaceTraffic, type HqFloor } from "@/components/hq-building";
import { LiveClock } from "@/components/live-clock";

type Agent = {
  id: string;
  name: string;
  code: string;
  motto: string;
  room: string;
  job: string;
  palette: RobotPalette;
  gear: RobotGear;
  item: RobotItem;
  tasks: AgentTask[];
  href?: string;
  /** 이름표에 띄울 역할. 동료가 따로 있는 층에만 적는다. */
  role?: string;
  staff?: DetailAgent[];
};

// 임시 카드용 예시 데이터. 실제 에이전트가 생기면 백엔드 응답으로 바꾼다.
const AGENTS: Agent[] = [
  {
    id: "plan",
    name: "기획 담당",
    code: "PLAN",
    motto: "할 일을 쪼개서 나눠 줘요",
    room: "로비 · 요청 접수",
    job: "요청 접수",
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
    job: "자료 수집과 정리",
    palette: { main: "#22c55e", light: "#86efac", dark: "#15803d" },
    gear: "dish",
    item: "cube",
    tasks: [
      { label: "자료 수집", status: "진행", progress: 75 },
      { label: "분석에 넘김", status: "대기", progress: 0 },
    ],
    staff: [
      {
        name: "아키텍트",
        role: "구조 설계",
        code: "AA",
        job: "구조 설계",
        tasks: [
          { label: "설계도 그리기", status: "진행", progress: 70 },
          { label: "설계 검토", status: "대기", progress: 0 },
        ],
        palette: { main: "#3b82f6", light: "#93c5fd", dark: "#1d4ed8" },
        gear: "antenna",
        item: "clipboard",
      },
      {
        name: "DBA",
        role: "DB 관리",
        code: "DB",
        job: "DB 관리",
        tasks: [
          { label: "테이블 정리", status: "진행", progress: 55 },
          { label: "백업 확인", status: "완료", progress: 100 },
        ],
        palette: { main: "#eab308", light: "#fde047", dark: "#a16207" },
        gear: "dish",
        item: "cube",
      },
      {
        name: "디벨로퍼",
        role: "기능 개발",
        code: "DEV",
        job: "기능 개발",
        tasks: [
          { label: "API 만들기", status: "진행", progress: 60 },
          { label: "오류 고치기", status: "진행", progress: 30 },
        ],
        palette: { main: "#a855f7", light: "#d8b4fe", dark: "#7e22ce" },
        gear: "propeller",
        item: "chart",
      },
      {
        name: "오퍼레이터",
        role: "시스템 운영",
        code: "OPS",
        job: "시스템 운영",
        tasks: [
          { label: "서버 살피기", status: "진행", progress: 80 },
          { label: "장애 기록", status: "대기", progress: 0 },
        ],
        palette: { main: "#ef4444", light: "#fca5a5", dark: "#b91c1c" },
        gear: "bell",
        item: "clipboard",
      },
      {
        name: "퍼블리셔",
        role: "화면 제작",
        code: "PUB",
        job: "화면 제작",
        tasks: [
          { label: "화면 만들기", status: "진행", progress: 65 },
          { label: "모바일 맞추기", status: "진행", progress: 40 },
        ],
        palette: { main: "#ec4899", light: "#f9a8d4", dark: "#be185d" },
        gear: "antenna",
        item: "envelope",
      },
      {
        name: "데브옵스",
        role: "배포 자동화",
        code: "CI/CD",
        job: "배포 자동화",
        tasks: [
          { label: "자동 배포 준비", status: "진행", progress: 45 },
          { label: "배포 확인", status: "대기", progress: 0 },
        ],
        palette: { main: "#06b6d4", light: "#67e8f9", dark: "#0e7490" },
        gear: "propeller",
        item: "cube",
      },
    ],
  },
  {
    id: "analysis",
    name: "오행",
    code: "ML",
    motto: "숫자 속 의미를 찾아요",
    room: "분석실 · 오픈 오피스",
    job: "분석과 운세 페이지 관리",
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
    motto: "들어온 메일을 챙겨요",
    room: "회의실 · 우편함",
    job: "메일 관리",
    palette: { main: "#ec4899", light: "#f9a8d4", dark: "#be185d" },
    gear: "propeller",
    item: "envelope",
    tasks: [
      { label: "받은 메일 확인", status: "대기", progress: 0 },
      { label: "답장 알림", status: "대기", progress: 0 },
    ],
    href: "/admin/mail",
    role: "메일 담당",
    staff: [
      {
        name: "오케스트레이터",
        role: "일 나누기 담당",
        code: "ORC",
        job: "일 나누기 담당",
        tasks: [
          { label: "일 나누기", status: "대기", progress: 0 },
          { label: "결과 모으기", status: "대기", progress: 0 },
        ],
        palette: { main: "#6366f1", light: "#a5b4fc", dark: "#3730a3" },
        gear: "antenna",
        item: "clipboard",
      },
      {
        name: "게임개발자",
        role: "개발 보고 담당",
        code: "GAME",
        job: "개발 보고 담당",
        tasks: [
          { label: "커밋 모으기", status: "완료", progress: 100 },
          { label: "보고 메일 보내기", status: "완료", progress: 100 },
        ],
        palette: { main: "#14b8a6", light: "#5eead4", dark: "#0f766e" },
        gear: "cap",
        item: "cube",
        href: "/admin/game-developer",
      },
    ],
  },
];

// 본사는 4층이고 옥상은 그 위 칸이다.
const HQ_ROOF_LEVEL = AGENTS.length + 1;

function FloorInfo({ agent, level, next }: { agent: Agent; level: number; next: Agent | null }) {
  const working = agent.tasks.some((task) => task.status === "진행");

  return (
    <article
      className="relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/85 backdrop-blur transition group-hover:-translate-y-1 group-hover:border-white/30 group-hover:bg-slate-900"
      style={{ borderLeft: `3px solid ${agent.palette.main}` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-40 opacity-20"
        style={{ background: `radial-gradient(100% 60% at 0% 30%, ${agent.palette.main}, transparent)` }}
      />

      <header className="relative flex items-start justify-between gap-2 px-4 pt-3 lg:items-center lg:px-3 lg:py-1.5">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold tracking-widest" style={{ color: agent.palette.light }}>
            {level}F · {agent.room}
          </p>
          <h3 className="flex items-baseline gap-1.5 whitespace-nowrap text-base font-bold text-white lg:text-sm">
            {agent.name}
            <ZoomIn className="size-4 self-center" style={{ color: agent.palette.light }} />
            <span className="text-[10px] font-semibold tracking-widest lg:hidden" style={{ color: agent.palette.light }}>
              {agent.code}
            </span>
          </h3>
          <p className="text-xs text-slate-400 lg:hidden">{agent.motto}</p>
        </div>
        <span className="text-2xl font-bold tabular-nums lg:absolute lg:right-3 lg:bottom-1 lg:text-lg" style={{ color: agent.palette.light }}>
          {averageProgress(agent.tasks)}
          <span className="text-sm">%</span>
        </span>
      </header>

      <div className="relative px-4 py-2.5 lg:hidden">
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

      <footer className="relative flex items-center justify-between border-t border-white/5 px-4 py-2 text-xs lg:hidden">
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

function toHqFloor(agent: Agent, level: number): HqFloor {
  const { id, palette, gear, item, name, href, role, staff } = agent;
  return { id, level, palette, gear, item, name, href, role, staff };
}

export function HqOffice() {
  const buildingRef = useRef<HTMLDivElement>(null);
  // 크게 볼 층과 확대를 시작할 화면 위치. null이면 건물 전체를 보여 준다.
  const [zoom, setZoom] = useState<{ floorId: string; from: ZoomBox } | null>(null);

  const tasks = AGENTS.flatMap((agent) => agent.tasks);
  const inProgress = tasks.filter((task) => task.status === "진행").length;
  const remaining = tasks.filter((task) => task.status !== "완료").length;
  // 1층이 첫 단계다. 카드는 건물처럼 위층부터 보여 준다.
  const floors = AGENTS.map((agent, index) => ({ agent, level: index + 1, next: AGENTS[index + 1] ?? null }));
  const topDown = [...floors].reverse();
  const zoomed = floors.find(({ agent }) => agent.id === zoom?.floorId);

  function openFloor(floorId: string) {
    const target = floors.find(({ agent }) => agent.id === floorId);
    if (!buildingRef.current || !target) return;
    setZoom({ floorId, from: measureFloor(buildingRef.current, target.level, HQ_ROOF_LEVEL, HQ_LAYOUT) });
  }

  return (
    <section
      aria-labelledby="agent-office-title"
      className="relative flex flex-col overflow-hidden rounded-3xl p-4 text-white sm:p-6 lg:p-4"
      style={{ background: NIGHT_SKY }}
    >
      <SpaceTraffic />

      {zoom !== null && zoomed !== undefined ? (
        <FloorDetail
          from={zoom.from}
          floor={toHqFloor(zoomed.agent, zoomed.level)}
          layout={HQ_LAYOUT}
          titleId="agent-office-title"
          title={zoomed.agent.room}
          description={`KIVI 본사 ${zoomed.level}층 · 예시 데이터`}
          sceneLabel={`크게 본 본사 ${zoomed.level}층 ${zoomed.agent.room}`}
          agents={[zoomed.agent, ...(zoomed.agent.staff ?? [])]}
          onClose={() => setZoom(null)}
        />
      ) : (
        <>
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
            <div ref={buildingRef} className={BUILDING_SIZE}>
              <HqBuilding
                sign="KIVI HQ"
                layout={HQ_LAYOUT}
                label="KIVI 본사 건물. 1층 로비부터 4층 회의실까지 층마다 에이전트들이 일하고 있으며, 2층에는 아키텍트, DBA, 디벨로퍼, 오퍼레이터, 퍼블리셔, 데브옵스가 있고, 옥상은 테라스입니다."
                floors={floors.map(({ agent, level }) => toHqFloor(agent, level))}
                onFloorClick={openFloor}
              />
            </div>

            <div className="flex flex-col gap-4 lg:contents">
              <FloorCardSlot level={HQ_ROOF_LEVEL} roofLevel={HQ_ROOF_LEVEL} color="#cbd5e1">
                <div className="rounded-2xl border border-white/10 bg-slate-900/85 p-4 backdrop-blur lg:px-3 lg:py-1.5">
                  <p className="text-[10px] font-semibold tracking-widest text-slate-300">RF · 옥상 테라스 관제실</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 lg:mt-0.5">
                    {[
                      { label: "에이전트", value: AGENTS.length },
                      { label: "진행 중", value: inProgress },
                      { label: "남은 일", value: remaining },
                    ].map(({ label, value }) => (
                      <div key={label} className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 lg:border-0 lg:bg-transparent lg:p-0">
                        <p className="text-2xl font-bold tabular-nums lg:text-base lg:leading-5">{value}</p>
                        <p className="text-xs whitespace-nowrap text-slate-400 lg:text-[10px]">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </FloorCardSlot>

              {topDown.map(({ agent, level, next }) => (
                <FloorCardSlot key={agent.id} level={level} roofLevel={HQ_ROOF_LEVEL} color={agent.palette.light}>
                  <button
                    type="button"
                    aria-label={`${level}층 ${agent.name} - 크게 보기`}
                    onClick={() => openFloor(agent.id)}
                    className="group block w-full cursor-pointer rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <FloorInfo agent={agent} level={level} next={next} />
                  </button>
                </FloorCardSlot>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
