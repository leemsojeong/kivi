"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { AgentRobot } from "@/components/agent-robot";
import {
  HqFloorView,
  floorViewInBuilding,
  type BuildingLayout,
  type HqAgent,
  type HqFloor,
} from "@/components/hq-building";
import { LiveClock } from "@/components/live-clock";
import { Button } from "@/components/ui/button";

export type TaskStatus = "진행" | "대기" | "완료";

export type AgentTask = {
  label: string;
  status: TaskStatus;
  progress: number;
};

/** 확대 화면 아래에 카드로 보여 줄 에이전트 */
export type DetailAgent = HqAgent & {
  code: string;
  job: string;
  tasks: AgentTask[];
};

export const STATUS_STYLE: Record<TaskStatus, string> = {
  진행: "bg-sky-500/15 text-sky-300",
  대기: "bg-slate-500/20 text-slate-400",
  완료: "bg-emerald-500/15 text-emerald-300",
};

export function averageProgress(tasks: AgentTask[]) {
  if (tasks.length === 0) return 0;
  return Math.round(tasks.reduce((sum, task) => sum + task.progress, 0) / tasks.length);
}

/** 확대를 시작할 화면 위치 */
export type ZoomBox = { left: number; top: number; width: number };

/** 건물 그림에서 그 층이 지금 보이는 자리를 잰다. */
export function measureFloor(element: HTMLElement, level: number, roofLevel: number, layout: BuildingLayout): ZoomBox {
  const building = element.getBoundingClientRect();
  const spot = floorViewInBuilding(level, roofLevel, layout);
  return {
    left: building.left + spot.left * building.width,
    top: building.top + spot.top * building.height,
    width: spot.width * building.width,
  };
}

function AgentCard({ agent }: { agent: DetailAgent }) {
  const { palette } = agent;
  return (
    <article
      className="rounded-xl border border-white/10 bg-slate-900/85 p-3 backdrop-blur"
      style={{ borderTop: `3px solid ${palette.main}` }}
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <h3 className="flex items-baseline gap-1.5 text-base font-bold">
            {agent.name}
            <span className="text-[10px] font-semibold tracking-widest" style={{ color: palette.light }}>
              {agent.code}
            </span>
          </h3>
          <p className="text-xs text-slate-400">{agent.job}</p>
        </div>
        <p className="text-2xl leading-none font-bold tabular-nums" style={{ color: palette.light }}>
          {averageProgress(agent.tasks)}
          <span className="text-sm">%</span>
        </p>
      </header>

      <div className="mt-2 flex items-center gap-3">
        <div className="aspect-[124/156] w-20 shrink-0">
          <AgentRobot id={`card-${agent.code}`} palette={palette} gear={agent.gear} item={agent.item} />
        </div>
        <ul className="flex min-w-0 flex-1 flex-col gap-3">
          {agent.tasks.map((task) => (
            <li key={task.label} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium">{task.label}</span>
                <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[task.status]}`}>
                  {task.status}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full" style={{ width: `${task.progress}%`, backgroundColor: palette.main }} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      {agent.href && (
        <Link
          href={agent.href}
          aria-label={`${agent.name} 페이지로 이동`}
          className="mt-2 flex w-fit items-center gap-1 text-xs font-semibold hover:underline"
          style={{ color: palette.light }}
        >
          페이지로 이동
          <ArrowUpRight className="size-3.5" />
        </Link>
      )}
    </article>
  );
}

// 건물 그림 속 그 층이 있던 자리(from)에서 시작해 제자리까지 커진다.
function ZoomedFloor({
  from,
  floor,
  layout,
  label,
}: {
  from: ZoomBox;
  floor: HqFloor;
  layout: BuildingLayout;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    // 좁은 화면에서는 카드가 건물 아래에 있으므로 커진 층이 보이는 곳으로 옮긴다.
    element.scrollIntoView({ block: "nearest" });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = element.getBoundingClientRect();
    const animation = element.animate(
      [
        {
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`,
        },
        { transform: "none" },
      ],
      { duration: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => animation.cancel();
  }, [from]);

  return (
    // 화면 높이를 넘지 않는 선에서 가장 크게 보여 준다. 1.504는 층 그림의 가로/세로 비율이다.
    <div
      ref={ref}
      className="mx-auto w-full origin-top-left"
      style={{ maxWidth: "max(420px, calc((100svh - 260px) * 1.504))" }}
    >
      <HqFloorView floor={floor} layout={layout} label={label} />
    </div>
  );
}

/** 한 층을 크게 보여 주고, 아래에 그 층 에이전트의 카드를 늘어놓는다. */
export function FloorDetail({
  from,
  floor,
  layout,
  titleId,
  title,
  description,
  sceneLabel,
  agents,
  onClose,
  footer,
}: {
  from: ZoomBox;
  floor: HqFloor;
  layout: BuildingLayout;
  titleId: string;
  title: string;
  description: string;
  sceneLabel: string;
  agents: DetailAgent[];
  onClose: () => void;
  footer?: ReactNode;
}) {
  const working = agents.flatMap((agent) => agent.tasks).filter((task) => task.status === "진행").length;
  const stats = [
    { label: "에이전트", value: agents.length },
    { label: "진행 중인 일", value: working },
  ];

  return (
    <div className="relative flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Button type="button" variant="secondary" size="sm" autoFocus onClick={onClose}>
            <ArrowLeft />
            건물 전체 보기
          </Button>
          <div>
            <h2 id={titleId} className="text-xl font-bold">
              {title}
            </h2>
            <p className="text-xs text-slate-400">{description}</p>
          </div>
        </div>
        <span className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
          <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
          LIVE
          <span className="text-slate-300">
            <LiveClock />
          </span>
        </span>
      </div>

      <ZoomedFloor from={from} floor={floor} layout={layout} label={sceneLabel} />

      <dl className="grid grid-cols-2 gap-3">
        {stats.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse rounded-xl border border-white/10 bg-slate-900/85 px-4 py-2">
            <dt className="text-xs text-slate-400">{label}</dt>
            <dd className="text-2xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className={`grid gap-3 ${agents.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {agents.map((agent) => (
          <AgentCard key={agent.code} agent={agent} />
        ))}
      </div>

      {footer}
    </div>
  );
}
