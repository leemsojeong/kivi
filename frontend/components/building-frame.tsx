import type { ReactNode } from "react";
import { HQ_LAYOUT, cardCenterPercent, isRightFloor } from "@/components/hq-building";

export const NIGHT_SKY =
  "radial-gradient(120% 60% at 50% 0%, #1e1b4b 0%, transparent 60%), radial-gradient(80% 40% at 20% 100%, #0c4a6e55 0%, transparent 70%), #020617";

// 화면 높이에 맞춰 건물 폭을 정해서, 넓은 화면(lg)에서는 건물이 스크롤 없이 한 화면에 들어온다.
// 240px은 메뉴·제목·여백 높이, 1.048은 본사 건물의 가로/세로 비율이다.
export const BUILDING_SIZE =
  "mx-auto w-full max-w-[600px] lg:w-[calc((100svh-240px)*1.048)] lg:min-w-[250px] lg:max-w-[calc(100%-22rem)]";
// 건물 양옆에 카드가 놓일 자리까지 더한 폭
export const OFFICE_SIZE = "relative mx-auto mt-2 flex w-full flex-col gap-6 lg:block lg:max-w-[calc((100svh-240px)*1.048+22rem)]";

// 넓은 화면(lg)부터는 카드를 층 반대편 빈자리에 띄워 건물 양쪽에 번갈아 보이고, 좁은 화면에서는 건물 아래에 차례로 쌓는다.
export function FloorCardSlot({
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
  const cardOnLeft = isRightFloor(level, HQ_LAYOUT);

  return (
    <div
      className={`lg:absolute lg:w-44 lg:-translate-y-1/2 ${cardOnLeft ? "lg:left-0" : "lg:right-0"}`}
      style={{ top: `${cardCenterPercent(level, roofLevel)}%` }}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1/2 hidden w-6 border-t border-dashed lg:block ${cardOnLeft ? "left-full" : "right-full"}`}
        style={{ borderColor: color }}
      />
      {children}
    </div>
  );
}
