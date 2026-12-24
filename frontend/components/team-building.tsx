"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ZoomIn } from "lucide-react";
import type { RobotPalette } from "@/components/agent-robot";
import { NIGHT_SKY } from "@/components/building-frame";
import { FloorDetail, measureFloor, type DetailAgent, type ZoomBox } from "@/components/floor-detail";
import { HqBuilding, SpaceTraffic, TEAM_LAYOUT, type HqFloor } from "@/components/hq-building";
import { TEAM_OFFICE_PATH } from "@/lib/api";

// 5층 회의실에 모여 일하는 2팀 에이전트. 화면에만 쓰는 임시 데이터다.
// 순서는 hq-building.tsx 의 5층 자리(SPOTS.team) 순서와 같다.
const TEAM_AGENTS: DetailAgent[] = [
  {
    name: "권하늘",
    role: "AA 아키텍트",
    code: "AA",
    job: "아키텍트",
    tasks: [
      { label: "구조 설계", status: "진행", progress: 70 },
      { label: "설계 넘기기", status: "진행", progress: 25 },
    ],
    palette: { main: "#0ea5e9", light: "#7dd3fc", dark: "#0369a1" },
    gear: "antenna",
    item: "clipboard",
  },
  {
    name: "임소정",
    role: "DBA DB 관리자",
    code: "DBA",
    job: "DB 관리자",
    tasks: [
      { label: "테이블 설계", status: "진행", progress: 80 },
      { label: "데이터 정리", status: "진행", progress: 45 },
    ],
    palette: { main: "#eab308", light: "#fde047", dark: "#a16207" },
    gear: "dish",
    item: "cube",
  },
  {
    name: "박다미",
    role: "DEV 서버 개발자",
    code: "DEV",
    job: "서버 개발자",
    tasks: [
      { label: "API 만들기", status: "진행", progress: 60 },
      { label: "서버 점검", status: "진행", progress: 35 },
    ],
    palette: { main: "#10b981", light: "#6ee7b7", dark: "#047857" },
    gear: "propeller",
    item: "chart",
  },
  {
    name: "김민지",
    role: "FE 프론트 엔지니어",
    code: "FE",
    job: "프론트 엔지니어",
    tasks: [
      { label: "화면 만들기", status: "진행", progress: 85 },
      { label: "버튼 연결", status: "진행", progress: 40 },
    ],
    palette: { main: "#a855f7", light: "#d8b4fe", dark: "#7e22ce" },
    gear: "bell",
    item: "clipboard",
  },
];

const TEAM_ROOM_LEVEL = 5;
const TEAM_ROOF_LEVEL = TEAM_ROOM_LEVEL + 1;
const TEAM_PALETTE: RobotPalette = { main: "#f43f5e", light: "#fda4af", dark: "#be123c" };
const VACANT_PALETTE: RobotPalette = { main: "#475569", light: "#94a3b8", dark: "#1e293b" };

const [LEAD, ...STAFF] = TEAM_AGENTS;

const TEAM_FLOOR: HqFloor = {
  id: "team",
  level: TEAM_ROOM_LEVEL,
  palette: TEAM_PALETTE,
  gear: "antenna",
  item: "clipboard",
  name: "팀 회의실",
  lead: LEAD,
  staff: STAFF,
};

const FLOORS: HqFloor[] = [
  ...[1, 2, 3, 4].map(
    (level): HqFloor => ({
      id: `vacant-${level}`,
      level,
      palette: VACANT_PALETTE,
      gear: "antenna",
      item: "clipboard",
      name: "빈 층",
      vacant: true,
    }),
  ),
  TEAM_FLOOR,
];

export function TeamBuilding() {
  const buildingRef = useRef<HTMLDivElement>(null);
  // 5층을 크게 볼 때, 확대를 시작할 화면 위치. null이면 건물 전체를 보여 준다.
  const [zoomFrom, setZoomFrom] = useState<ZoomBox | null>(null);

  function openTeamFloor() {
    if (!buildingRef.current) return;
    setZoomFrom(measureFloor(buildingRef.current, TEAM_ROOM_LEVEL, TEAM_ROOF_LEVEL, TEAM_LAYOUT));
  }

  return (
    <section
      aria-labelledby="team-building-title"
      className="relative flex flex-col overflow-hidden rounded-3xl p-4 text-white sm:p-6 lg:p-4"
      style={{ background: NIGHT_SKY }}
    >
      <SpaceTraffic />

      {zoomFrom !== null ? (
        <FloorDetail
          from={zoomFrom}
          floor={TEAM_FLOOR}
          layout={TEAM_LAYOUT}
          titleId="team-building-title"
          title="우리 팀 사무실"
          description={`작업빌딩 ${TEAM_ROOM_LEVEL}층 · 팀 회의실 · 예시 데이터`}
          sceneLabel="크게 본 5층 팀 회의실. 회의 탁자를 가운데 두고 2팀 에이전트 네 명이 각자 책상 앞에 있습니다."
          agents={TEAM_AGENTS}
          onClose={() => setZoomFrom(null)}
          footer={
            <Link
              href={TEAM_OFFICE_PATH}
              className="flex w-fit items-center gap-1 text-sm font-semibold hover:underline"
              style={{ color: TEAM_PALETTE.light }}
            >
              팀 프로젝트실로 들어가기
              <ArrowUpRight className="size-4" />
            </Link>
          }
        />
      ) : (
        <>
          <div className="relative">
            <h2 id="team-building-title" className="text-xl font-bold">
              작업빌딩 · 멀티에이전트 사무실
            </h2>
            <p className="text-xs text-slate-400">2팀 에이전트가 5층 회의실에 모여 일해요 · 예시 데이터</p>
          </div>

          <div className="relative mx-auto mt-2 flex w-full max-w-[880px] flex-col gap-6">
            <div ref={buildingRef}>
              <HqBuilding
                sign="작업빌딩"
                layout={TEAM_LAYOUT}
                label="작업빌딩. 5층 회의실에 2팀 에이전트 네 명이 모여 일하고, 1층부터 4층까지는 비어 있으며, 옥상은 테라스입니다."
                floors={FLOORS}
                onFloorClick={openTeamFloor}
              />
            </div>

            {/* 넓은 화면에서는 5층 바로 위 빈자리에 띄우고, 좁은 화면에서는 건물 아래에 둔다. */}
            <div className="lg:absolute lg:top-0 lg:right-0 lg:w-44">
              <button
                type="button"
                onClick={openTeamFloor}
                className="group block w-full cursor-pointer rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <div
                  className="rounded-2xl border border-white/10 bg-slate-900/85 px-4 py-3 backdrop-blur lg:px-3 lg:py-1.5 transition group-hover:-translate-y-1 group-hover:border-white/30 group-hover:bg-slate-900"
                  style={{ borderLeft: `3px solid ${TEAM_PALETTE.main}` }}
                >
                  <p className="text-[10px] font-semibold tracking-widest" style={{ color: TEAM_PALETTE.light }}>
                    {TEAM_ROOM_LEVEL}F · 팀 회의실
                  </p>
                  <h3 className="flex items-center gap-1.5 whitespace-nowrap text-base font-bold text-white lg:text-sm">
                    우리 팀 사무실
                    <ZoomIn className="size-4" style={{ color: TEAM_PALETTE.light }} />
                  </h3>
                  <ul className="mt-2 flex flex-col gap-1.5 lg:mt-0.5 lg:gap-0">
                    {TEAM_AGENTS.map((agent) => (
                      <li key={agent.name} className="flex items-baseline gap-1.5 whitespace-nowrap">
                        <span className="text-sm font-semibold lg:text-xs" style={{ color: agent.palette.light }}>
                          {agent.name}
                        </span>
                        <span className="truncate text-xs text-slate-400 lg:text-[10px]">{agent.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
