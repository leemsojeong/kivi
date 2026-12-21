import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { AgentRobot, type RobotPalette } from "@/components/agent-robot";

const OHAENG_PALETTE: RobotPalette = { main: "#f97316", light: "#fdba74", dark: "#c2410c" };

// 오행 에이전트가 관리하는 페이지 목록. 새 페이지가 생기면 여기에 추가한다.
const MANAGED_PAGES = [
  {
    href: "/saju",
    title: "재미사주",
    description: "사주를 풀어 보여 주는 페이지예요.",
  },
];

export default function AdminOhaengPage() {
  return (
    <main className="mt-4 flex flex-col gap-4 pb-6">
      <Link
        href="/admin"
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        멀티에이전트 사무실
      </Link>

      <section
        aria-labelledby="ohaeng-title"
        className="relative overflow-hidden rounded-3xl bg-slate-950 p-5 text-white sm:p-6"
        style={{ borderTop: `3px solid ${OHAENG_PALETTE.main}` }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-25"
          style={{ background: `radial-gradient(60% 100% at 20% 0%, ${OHAENG_PALETTE.main}, transparent)` }}
        />

        <div className="relative flex items-center gap-5">
          <div className="aspect-[124/156] w-24 shrink-0 sm:w-28">
            <AgentRobot id="ohaeng" palette={OHAENG_PALETTE} gear="bell" item="chart" />
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-widest" style={{ color: OHAENG_PALETTE.light }}>
              3F · 오행 관리실
            </p>
            <h1 id="ohaeng-title" className="text-2xl font-bold">
              오행
            </h1>
            <p className="text-sm text-slate-400">사주 같은 운세 페이지를 맡아서 관리해요.</p>
          </div>
        </div>

        <h2 className="relative mt-6 text-sm font-semibold text-slate-300">관리하는 페이지</h2>
        <ul className="relative mt-2 grid gap-3 sm:grid-cols-2">
          {MANAGED_PAGES.map((page) => (
            <li key={page.href}>
              <Link
                href={page.href}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 transition hover:-translate-y-0.5 hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <span>
                  <span className="block font-semibold">{page.title}</span>
                  <span className="block text-xs text-slate-400">{page.description}</span>
                </span>
                <ArrowUpRight className="size-4 shrink-0" style={{ color: OHAENG_PALETTE.light }} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
