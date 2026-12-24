import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { AgentRobot, type RobotPalette } from "@/components/agent-robot";
import { OFFICE_PATH } from "@/lib/api";

const GAME_DEVELOPER_PALETTE: RobotPalette = { main: "#14b8a6", light: "#5eead4", dark: "#0f766e" };

// 루틴은 Claude 클라우드 예약 작업으로 돈다. 시간이나 내용을 바꾸면 아래 설명도 함께 고친다.
const ROUTINE_URL = "https://claude.ai/code/routines/trig_01FWgjnB8CjD4t6vJ2NgXFXT";
const ROUTINE_DETAILS = [
  { label: "시간", value: "매일 아침 7시 (한국 시간)" },
  { label: "대상", value: "GitHub leemsojeong/kivi" },
  { label: "범위", value: "전날 저녁 6시부터 오늘 아침 7시까지의 커밋, PR, 이슈" },
  { label: "내용", value: "되는 것, 안 되는 것, 다음 할 일, 근거(커밋 링크)" },
  { label: "보내기", value: "관리자 메일 · 제목 “[개발 보고] 날짜”" },
  { label: "변경이 없으면", value: "“변경 없음” 한 줄만 보내요" },
  { label: "하지 않는 일", value: "코드 수정, 머지, 배포" },
];

export default function GameDeveloperPage() {
  return (
    <main className="mt-4 flex flex-col gap-4 pb-6">
      <Link
        href={OFFICE_PATH}
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        KIVI 본사
      </Link>

      <section
        aria-labelledby="game-developer-title"
        className="relative overflow-hidden rounded-3xl bg-slate-950 p-5 text-white sm:p-6"
        style={{ borderTop: `3px solid ${GAME_DEVELOPER_PALETTE.main}` }}
      >
        <div className="flex items-center gap-5">
          <div className="aspect-[124/156] w-24 shrink-0 sm:w-28">
            <AgentRobot id="game-developer" palette={GAME_DEVELOPER_PALETTE} gear="cap" item="cube" />
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-widest" style={{ color: GAME_DEVELOPER_PALETTE.light }}>
              4F · 메일 관리자 층
            </p>
            <h1 id="game-developer-title" className="text-2xl font-bold">
              게임개발자
            </h1>
            <p className="text-sm text-slate-400">지난밤에 바뀐 코드를 정리해서 아침마다 메일로 알려 줘요.</p>
          </div>
        </div>

        <h2 className="mt-6 text-sm font-semibold text-slate-300">지난밤 개발 보고 루틴</h2>
        <dl className="mt-2 divide-y divide-white/10 rounded-2xl border border-white/10 bg-slate-900/80 px-4">
          {ROUTINE_DETAILS.map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-0.5 py-2.5 text-sm sm:flex-row sm:gap-4">
              <dt className="w-28 shrink-0 text-slate-400">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <a
          href={ROUTINE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold hover:underline"
          style={{ color: GAME_DEVELOPER_PALETTE.light }}
        >
          Claude에서 실행 기록 보기
          <ArrowUpRight className="size-4" />
        </a>
      </section>
    </main>
  );
}
