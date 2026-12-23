import Link from "next/link";
import type { ReactNode } from "react";
import {
  AgentRobot,
  type RobotGear,
  type RobotItem,
  type RobotPalette,
} from "@/components/agent-robot";

export type HqFloor = {
  id: string;
  level: number;
  palette: RobotPalette;
  gear: RobotGear;
  item: RobotItem;
  name: string;
  href?: string;
  /** 있으면 담당 에이전트 머리 위에 이름과 이 역할을 띄운다. */
  role?: string;
};

// ─── 건물 좌표계 ───────────────────────────────────────────
// 한 층은 가로(x) 0~12, 세로(y) 0~7 칸짜리 방이고, 높이(z)는 픽셀이다.
// 화면 좌표는 2:1 아이소메트릭으로 바꾼다. 뒤 모서리 (0,0)이 (OX, OY)에 온다.
const OX = 150;
const OY = 70;
const ROOM_X = 12;
const ROOM_Y = 7;
const SLAB = 10;
const WALL = 60;
const ROOF_TOP = 24;
const FLOOR_PITCH = 115;
// 짝수 층을 오른쪽으로 미는 거리. 층이 지그재그로 어긋나서 층 간격을 좁혀도 방이 덜 가려진다.
const FLOOR_SHIFT = 200;
const VIEW_W = 380 + FLOOR_SHIFT;
// 1층 바닥 아래로 남기는 공간까지 더한 높이
const GROUND_H = 256;

// roofLevel은 옥상이 몇 번째 층인지다. 4층 건물이면 5.
function floorOffset(level: number, roofLevel: number) {
  return ROOF_TOP + FLOOR_PITCH * (roofLevel - level);
}

function viewHeight(roofLevel: number) {
  return floorOffset(1, roofLevel) + GROUND_H;
}

/** 짝수 층은 오른쪽, 홀수 층은 왼쪽에 선다. */
export function isRightFloor(level: number) {
  return level % 2 === 0;
}

/** 층 반대편 빈자리(같은 쪽 위아래 층 사이)의 세로 중심을 건물 높이 대비 %로 돌려준다. 카드 정렬용. */
export function cardCenterPercent(level: number, roofLevel: number) {
  const gapCenter = isRightFloor(level) ? 101 : 141;
  return ((floorOffset(level, roofLevel) + gapCenter) / viewHeight(roofLevel)) * 100;
}

type P3 = [number, number, number];

function px(x: number, y: number, z = 0): [number, number] {
  return [OX + 16 * x - 16 * y, OY + 8 * x + 8 * y - z];
}

function poly(...corners: P3[]) {
  return corners.map(([x, y, z]) => px(x, y, z).join(",")).join(" ");
}

function wallY(x0: number, x1: number, z0: number, z1: number, y = 0.04) {
  return poly([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
}

function wallX(y0: number, y1: number, z0: number, z1: number, x = 0.04) {
  return poly([x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]);
}

// ─── 색 ────────────────────────────────────────────────────
type Shade = { top: string; right: string; front: string };

const WOOD: Shade = { top: "#c99a62", right: "#8d6238", front: "#6f4a29" };
const DARK_WOOD: Shade = { top: "#7c4a25", right: "#4a2c16", front: "#5c381c" };
const WHITE: Shade = { top: "#e2e8f0", right: "#94a3b8", front: "#cbd5e1" };
const STEEL: Shade = { top: "#64748b", right: "#334155", front: "#475569" };
const RACK: Shade = { top: "#475569", right: "#1e293b", front: "#111827" };
const POT: Shade = { top: "#a8a29e", right: "#57534e", front: "#78716c" };
const STAIR: Shade = { top: "#cbd5e1", right: "#64748b", front: "#94a3b8" };
const TERRACE_ACCENT: Shade = { top: "#fbbf24", right: "#b45309", front: "#d97706" };

function tint(palette: RobotPalette): Shade {
  return { top: palette.light, right: palette.dark, front: palette.main };
}

// ─── 기본 도형 ─────────────────────────────────────────────
function Box({
  x0,
  y0,
  x1,
  y1,
  z0 = 0,
  h,
  shade,
}: {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  z0?: number;
  h: number;
  shade: Shade;
}) {
  const z1 = z0 + h;
  return (
    <g>
      <polygon points={poly([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1])} fill={shade.right} />
      <polygon points={poly([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1])} fill={shade.front} />
      <polygon points={poly([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1])} fill={shade.top} />
    </g>
  );
}

function Desk({ x, y, w = 2, d = 0.9, screen }: { x: number; y: number; w?: number; d?: number; screen: string }) {
  const sy = y + 0.25;
  return (
    <g>
      <Box x0={x} y0={y} x1={x + w} y1={y + d} h={11} shade={WHITE} />
      <polygon points={poly([x + 0.35, sy, 11], [x + w - 0.35, sy, 11], [x + w - 0.35, sy, 24], [x + 0.35, sy, 24])} fill="#0f172a" />
      <polygon
        points={poly([x + 0.45, sy, 13], [x + w - 0.45, sy, 13], [x + w - 0.45, sy, 22.5], [x + 0.45, sy, 22.5])}
        fill={screen}
      >
        <animate
          attributeName="opacity"
          values="0.95;0.5;0.95"
          dur="3s"
          begin={`${((x + y) * 0.37) % 2}s`}
          repeatCount="indefinite"
        />
      </polygon>
    </g>
  );
}

function Chair({ x, y, shade, facing = "back" }: { x: number; y: number; shade: Shade; facing?: "back" | "front" }) {
  const seat = <Box x0={x} y0={y} x1={x + 0.6} y1={y + 0.6} h={6} shade={shade} />;
  // 책상을 등지는 쪽에 등받이를 둔다. 뒤쪽 등받이는 의자보다 먼저 그린다.
  return facing === "back" ? (
    <g>
      {seat}
      <Box x0={x} y0={y + 0.48} x1={x + 0.6} y1={y + 0.6} z0={6} h={9} shade={shade} />
    </g>
  ) : (
    <g>
      <Box x0={x} y0={y} x1={x + 0.6} y1={y + 0.12} z0={6} h={9} shade={shade} />
      {seat}
    </g>
  );
}

function Plant({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  const [cx, cy] = px(x, y, 8 + 7 * size);
  return (
    <g>
      <Box x0={x - 0.3} y0={y - 0.3} x1={x + 0.3} y1={y + 0.3} h={8} shade={POT} />
      <circle cx={cx} cy={cy} r={6.5 * size} fill="#15803d" />
      <circle cx={cx - 3 * size} cy={cy - 3 * size} r={4.5 * size} fill="#22c55e" />
      <circle cx={cx + 3 * size} cy={cy - 1 * size} r={3.5 * size} fill="#4ade80" />
    </g>
  );
}

function Parasol({ x, y, canopy }: { x: number; y: number; canopy: [string, string] }) {
  const [top, side] = canopy;
  const peak = px(x, y, 42);
  const west = px(x - 1.3, y, 33);
  const north = px(x, y - 1.3, 33);
  const east = px(x + 1.3, y, 33);
  const south = px(x, y + 1.3, 33);
  const [poleX, poleY] = px(x, y, 9);
  const tri = (a: [number, number], b: [number, number]) => `${peak.join(",")} ${a.join(",")} ${b.join(",")}`;
  return (
    <g>
      <Box x0={x - 0.35} y0={y - 0.35} x1={x + 0.35} y1={y + 0.35} h={9} shade={WHITE} />
      <Box x0={x + 0.6} y0={y - 0.25} x1={x + 1.05} y1={y + 0.2} h={6} shade={TERRACE_ACCENT} />
      <Box x0={x - 0.25} y0={y + 0.6} x1={x + 0.2} y1={y + 1.05} h={6} shade={TERRACE_ACCENT} />
      <line x1={poleX} y1={poleY} x2={peak[0]} y2={peak[1]} stroke="#e2e8f0" strokeWidth={1.2} />
      <polygon points={tri(west, north)} fill={side} />
      <polygon points={tri(north, east)} fill={top} />
      <polygon points={tri(east, south)} fill={side} />
      <polygon points={tri(south, west)} fill={top} />
    </g>
  );
}

function StairCore() {
  const steps = [0, 1, 2, 3, 4, 5];
  const [r0x, r0y] = px(2.2, 2.4, 14);
  const [r1x, r1y] = px(2.2, 0.2, 58);
  return (
    <g>
      {steps.map((i) => (
        <Box key={i} x0={0.2} y0={i * 0.4} x1={2.2} y1={i * 0.4 + 0.4} h={48 - i * 8} shade={STAIR} />
      ))}
      <line x1={r0x} y1={r0y} x2={r1x} y2={r1y} stroke="#e2e8f0" strokeWidth={1.2} />
    </g>
  );
}

// ─── 가구 그리는 순서(뒤에서 앞으로) ───────────────────────
type Piece = { key: string; x0: number; y0: number; x1: number; y1: number; node: ReactNode };

function piece(key: string, [x0, y0, x1, y1]: [number, number, number, number], node: ReactNode): Piece {
  return { key, x0, y0, x1, y1, node };
}

// a가 b보다 확실히 뒤에 있으면 true. 한 축으로 떨어져 있고 다른 축이 겹칠 때만 판단한다.
function mustPrecede(a: Piece, b: Piece) {
  const overlapX = a.x0 < b.x1 && b.x0 < a.x1;
  const overlapY = a.y0 < b.y1 && b.y0 < a.y1;
  return (a.x1 <= b.x0 && overlapY) || (a.y1 <= b.y0 && overlapX);
}

function paintOrder(pieces: Piece[]) {
  const rest = [...pieces];
  const ordered: Piece[] = [];
  const depth = (p: Piece) => p.x0 + p.x1 + p.y0 + p.y1;
  while (rest.length > 0) {
    const free = rest.filter((p) => !rest.some((q) => q !== p && mustPrecede(q, p)));
    const pool = (free.length > 0 ? free : rest).sort((a, b) => depth(a) - depth(b));
    const next = pool[0];
    ordered.push(next);
    rest.splice(rest.indexOf(next), 1);
  }
  return ordered;
}

// ─── 층별 인테리어 ─────────────────────────────────────────
function lobbyFloor(palette: RobotPalette): Piece[] {
  const bars = [0, 1, 2, 3, 4, 5];
  const [doorX, doorY] = px(11.55, 5.6, 0);
  const [, doorTopY] = px(11.55, 5.6, 26);
  return [
    piece("stairs", [0.2, 0, 2.2, 2.4], <StairCore />),
    piece(
      "board",
      [3.4, 0, 8.4, 0.05],
      <g>
        <polygon points={wallY(3.4, 8.4, 22, 48)} fill="#0f172a" />
        <polygon points={wallY(3.6, 8.2, 24, 46)} fill={palette.main} opacity={0.35} />
        {bars.map((i) => (
          <polygon
            key={i}
            points={wallY(4 + i * 0.7, 4.4 + i * 0.7, 26, 30 + ((i * 7) % 13))}
            fill={palette.light}
            opacity={0.9}
          />
        ))}
      </g>,
    ),
    piece(
      "reception",
      [5, 2.2, 8.6, 3],
      <g>
        <Box x0={5} y0={2.2} x1={8.6} y1={3} h={12} shade={WOOD} />
        <polygon points={poly([5, 2.85, 12], [8.6, 2.85, 12], [8.6, 3, 12], [5, 3, 12])} fill={palette.light} />
        <Desk x={6} y={2.25} w={1.6} d={0.01} screen={palette.light} />
      </g>,
    ),
    piece("reception-side", [8.6, 2.2, 9.4, 4.2], <Box x0={8.6} y0={2.2} x1={9.4} y1={4.2} h={12} shade={WOOD} />),
    piece("sofa-back", [1, 4.6, 3.8, 5], <Box x0={1} y0={4.6} x1={3.8} y1={5} h={14} shade={tint(palette)} />),
    piece("sofa-seat", [1, 5, 3.8, 5.8], <Box x0={1} y0={5} x1={3.8} y1={5.8} h={7} shade={tint(palette)} />),
    piece("coffee", [1.6, 6.1, 3.2, 6.6], <Box x0={1.6} y0={6.1} x1={3.2} y1={6.6} h={5} shade={WOOD} />),
    piece("plant-a", [11, 0.4, 11.6, 1], <Plant x={11.3} y={0.7} size={1.2} />),
    piece("plant-b", [11, 4.6, 11.6, 5.2], <Plant x={11.3} y={4.9} />),
    piece(
      "door",
      [11.1, 5, 12, 6.2],
      <g>
        <ellipse cx={doorX} cy={doorY} rx={13} ry={6.5} fill="#bae6fd" opacity={0.18} stroke="#e0f2fe" strokeOpacity={0.5} />
        <line x1={doorX - 13} y1={doorY} x2={doorX - 13} y2={doorTopY} stroke="#e0f2fe" strokeOpacity={0.6} />
        <line x1={doorX + 13} y1={doorY} x2={doorX + 13} y2={doorTopY} stroke="#e0f2fe" strokeOpacity={0.6} />
        <line x1={doorX} y1={doorY} x2={doorX} y2={doorTopY} stroke="#e0f2fe" strokeOpacity={0.8}>
          <animate attributeName="x1" values={`${doorX - 11};${doorX + 11};${doorX - 11}`} dur="4s" repeatCount="indefinite" />
          <animate attributeName="x2" values={`${doorX - 11};${doorX + 11};${doorX - 11}`} dur="4s" repeatCount="indefinite" />
        </line>
        <ellipse cx={doorX} cy={doorTopY} rx={13} ry={6.5} fill="#e0f2fe" opacity={0.25} />
      </g>,
    ),
  ];
}

function Rack({ x0, y0, x1, y1, h, palette, seed }: { x0: number; y0: number; x1: number; y1: number; h: number; palette: RobotPalette; seed: number }) {
  const rows = [8, 15, 22, 29, 36].filter((z) => z < h - 3);
  return (
    <g>
      <Box x0={x0} y0={y0} x1={x1} y1={y1} h={h} shade={RACK} />
      {rows.map((z, r) =>
        [0.2, 0.42].map((dx, c) => {
          const [cx, cy] = px(x0 + dx, y1, z);
          return (
            <circle key={`${z}-${dx}`} cx={cx} cy={cy} r={1.1} fill={(r + c + seed) % 3 === 0 ? "#38bdf8" : palette.light}>
              <animate
                attributeName="opacity"
                values="1;0.15;1"
                dur={`${1 + ((r + seed) % 3) * 0.4}s`}
                begin={`${((seed + r * 2 + c) % 5) * 0.2}s`}
                repeatCount="indefinite"
              />
            </circle>
          );
        }),
      )}
    </g>
  );
}

function dataFloor(palette: RobotPalette): Piece[] {
  const front = [0, 1, 2, 3, 4];
  const back = [0, 1, 2, 3];
  return [
    piece("stairs", [0.2, 0, 2.2, 2.4], <StairCore />),
    ...front.map((i) =>
      piece(
        `rack-a${i}`,
        [6.4 + i, 0.3, 7.25 + i, 1.5],
        <Rack x0={6.4 + i} y0={0.3} x1={7.25 + i} y1={1.5} h={46} palette={palette} seed={i} />,
      ),
    ),
    ...back.map((i) =>
      piece(
        `rack-b${i}`,
        [7.4 + i, 2.6, 8.25 + i, 3.4],
        <Rack x0={7.4 + i} y0={2.6} x1={8.25 + i} y1={3.4} h={40} palette={palette} seed={i + 2} />,
      ),
    ),
    piece("partition", [5.6, 0.3, 5.8, 3.6], <Box x0={5.6} y0={0.3} x1={5.8} y1={3.6} h={34} shade={tint(palette)} />),
    piece("desk-a", [0.6, 3, 2.6, 3.9], <Desk x={0.6} y={3} screen={palette.light} />),
    piece("desk-b", [2.9, 3, 4.9, 3.9], <Desk x={2.9} y={3} screen="#38bdf8" />),
    piece("chair-a", [1.3, 4.1, 1.9, 4.7], <Chair x={1.3} y={4.1} shade={tint(palette)} />),
    piece("chair-b", [3.6, 4.1, 4.2, 4.7], <Chair x={3.6} y={4.1} shade={tint(palette)} />),
    piece(
      "cubes",
      [10.6, 5.3, 11.4, 6.1],
      <g>
        <Box x0={10.6} y0={5.3} x1={11.4} y1={6.1} h={8} shade={tint(palette)} />
        <Box x0={10.75} y0={5.45} x1={11.25} y1={5.95} z0={8} h={7} shade={WHITE} />
      </g>,
    ),
    piece("plant", [0.5, 5.3, 1.1, 5.9], <Plant x={0.8} y={5.6} />),
  ];
}

function analysisFloor(palette: RobotPalette): Piece[] {
  const cols = [2.6, 4.9, 7.2];
  const rows = [1.2, 3.4];
  const bars = [0, 1, 2, 3, 4];
  return [
    piece("stairs", [0.2, 0, 2.2, 2.4], <StairCore />),
    piece(
      "screen",
      [0, 3, 0.05, 6.6],
      <g>
        <polygon points={wallX(3, 6.6, 18, 50)} fill="#0f172a" />
        <polygon points={wallX(3.2, 6.4, 20, 48)} fill={palette.main} opacity={0.3} />
        {bars.map((i) => (
          <polygon
            key={i}
            points={wallX(3.5 + i * 0.6, 3.85 + i * 0.6, 22, 28 + i * 4)}
            fill={palette.light}
          >
            <animate
              attributeName="opacity"
              values="1;0.4;1"
              dur="2.2s"
              begin={`${i * 0.3}s`}
              repeatCount="indefinite"
            />
          </polygon>
        ))}
      </g>,
    ),
    ...rows.flatMap((y) =>
      cols.flatMap((x) => [
        piece(`desk-${x}-${y}`, [x, y, x + 2, y + 0.9], <Desk x={x} y={y} screen={palette.light} />),
        piece(
          `chair-${x}-${y}`,
          [x + 0.7, y + 1.05, x + 1.3, y + 1.65],
          <Chair x={x + 0.7} y={y + 1.05} shade={tint(palette)} />,
        ),
      ]),
    ),
    piece(
      "lounge",
      [10.4, 0.5, 11.7, 3.5],
      <g>
        <Box x0={10.4} y0={0.5} x1={11.7} y1={3.5} h={8} shade={tint(palette)} />
        <Box x0={11.4} y0={0.5} x1={11.7} y1={3.5} z0={8} h={10} shade={tint(palette)} />
      </g>,
    ),
    piece("plant", [11, 4.9, 11.6, 5.5], <Plant x={11.3} y={5.2} size={1.1} />),
  ];
}

function mailFloor(palette: RobotPalette): Piece[] {
  const seats = [4.4, 5.6, 6.8, 8];
  const shelves = [4, 16, 28];
  const books = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  const bookColors = ["#f87171", "#60a5fa", "#fbbf24", "#34d399", "#e2e8f0", palette.light];
  const cells = [0, 1, 2, 3];
  return [
    piece("stairs", [0.2, 0, 2.2, 2.4], <StairCore />),
    piece(
      "art",
      [3, 0, 6.2, 0.05],
      <g>
        <polygon points={wallY(3, 6.2, 28, 46)} fill="#e2e8f0" />
        <polygon points={wallY(3.15, 6.05, 29.5, 44.5)} fill="#4ade80" opacity={0.75} />
      </g>,
    ),
    piece(
      "mailbox",
      [8.4, 0, 11.6, 0.05],
      <g>
        <polygon points={wallY(8.4, 11.6, 8, 48)} fill="#0f172a" />
        {cells.flatMap((col) =>
          cells.map((row) => (
            <polygon
              key={`${col}-${row}`}
              points={wallY(8.6 + col * 0.75, 9.15 + col * 0.75, 11 + row * 9, 17 + row * 9, 0.06)}
              fill={palette.light}
              opacity={0.85}
            >
              {(col + row) % 3 === 0 && (
                <animate
                  attributeName="opacity"
                  values="0.85;0.2;0.85"
                  dur="1.8s"
                  begin={`${(col + row) * 0.25}s`}
                  repeatCount="indefinite"
                />
              )}
            </polygon>
          )),
        )}
      </g>,
    ),
    piece(
      "shelf",
      [0.15, 3, 0.75, 6.6],
      <g>
        <Box x0={0.15} y0={3} x1={0.75} y1={6.6} h={44} shade={DARK_WOOD} />
        {shelves.flatMap((z) =>
          books.map((b) => (
            <polygon
              key={`${z}-${b}`}
              points={poly(
                [0.76, 3.15 + b * 0.21, z],
                [0.76, 3.32 + b * 0.21, z],
                [0.76, 3.32 + b * 0.21, z + 8 + ((b * 5 + z) % 4)],
                [0.76, 3.15 + b * 0.21, z + 8 + ((b * 5 + z) % 4)],
              )}
              fill={bookColors[(b + z) % bookColors.length]}
            />
          )),
        )}
      </g>,
    ),
    ...seats.map((x) =>
      piece(`chair-back-${x}`, [x, 1.75, x + 0.6, 2.35], <Chair x={x} y={1.75} shade={tint(palette)} facing="front" />),
    ),
    piece(
      "table",
      [4, 2.4, 9, 3.6],
      <g>
        <Box x0={4} y0={2.4} x1={9} y1={3.6} h={12} shade={WOOD} />
        {[4.8, 6.4, 7.9].map((x) => (
          <polygon key={x} points={poly([x, 2.8, 12.2], [x + 0.5, 2.8, 12.2], [x + 0.5, 3.15, 12.2], [x, 3.15, 12.2])} fill="#f8fafc" />
        ))}
      </g>,
    ),
    ...seats.map((x) =>
      piece(`chair-front-${x}`, [x, 3.8, x + 0.6, 4.4], <Chair x={x} y={3.8} shade={tint(palette)} />),
    ),
    piece("plant-a", [3, 0.4, 3.6, 1], <Plant x={3.3} y={0.7} />),
    piece("plant-b", [11.1, 4.3, 11.7, 4.9], <Plant x={11.4} y={4.6} size={1.2} />),
  ];
}

// AA 아키텍트: 벽에 설계도, 가운데에 건물 모형이 놓인 큰 탁자
function architectFloor(palette: RobotPalette): Piece[] {
  const boxes: [number, number, number, number][] = [
    [4, 4.9, 34, 44],
    [5.6, 6.5, 34, 44],
    [7.2, 8.1, 34, 44],
    [5.6, 6.5, 19, 29],
  ];
  const links: [P3, P3][] = [
    [[4.9, 0.05, 39], [5.6, 0.05, 39]],
    [[6.5, 0.05, 39], [7.2, 0.05, 39]],
    [[6.05, 0.05, 34], [6.05, 0.05, 29]],
  ];
  const seats = [4.6, 6, 7.4];
  return [
    piece("stairs", [0.2, 0, 2.2, 2.4], <StairCore />),
    piece(
      "blueprint",
      [3.4, 0, 8.7, 0.05],
      <g>
        <polygon points={wallY(3.4, 8.7, 15, 49)} fill="#0c4a6e" stroke={palette.light} />
        {boxes.map(([x0, x1, z0, z1]) => (
          <polygon key={`${x0}-${z0}`} points={wallY(x0, x1, z0, z1)} fill="none" stroke="#e0f2fe" strokeWidth={1.2} />
        ))}
        {links.map(([a, b]) => (
          <polyline key={poly(a, b)} points={poly(a, b)} stroke="#e0f2fe" strokeWidth={1.2} />
        ))}
      </g>,
    ),
    ...seats.map((x) =>
      piece(`chair-back-${x}`, [x, 1.6, x + 0.6, 2.2], <Chair x={x} y={1.6} shade={tint(palette)} facing="front" />),
    ),
    piece(
      "model-table",
      [4, 2.3, 8.6, 3.8],
      <g>
        <Box x0={4} y0={2.3} x1={8.6} y1={3.8} h={11} shade={WOOD} />
        <Box x0={4.6} y0={2.6} x1={5.4} y1={3.3} z0={11} h={15} shade={WHITE} />
        <Box x0={5.8} y0={2.7} x1={6.6} y1={3.4} z0={11} h={22} shade={tint(palette)} />
        <Box x0={7} y0={2.6} x1={7.9} y1={3.4} z0={11} h={9} shade={WHITE} />
      </g>,
    ),
    piece("desk", [9.4, 1, 11.4, 1.9], <Desk x={9.4} y={1} screen={palette.light} />),
    piece("chair", [10.1, 2.05, 10.7, 2.65], <Chair x={10.1} y={2.05} shade={tint(palette)} />),
    piece("plant-a", [0.5, 4.6, 1.1, 5.2], <Plant x={0.8} y={4.9} size={1.2} />),
    piece("plant-b", [11, 4.9, 11.6, 5.5], <Plant x={11.3} y={5.2} />),
  ];
}

// DEV 서버 개발자: 벽에 코드 화면, 책상 네 개와 시험용 서버
function serverDevFloor(palette: RobotPalette): Piece[] {
  const lines: [number, number, string][] = [
    [0, 2.2, palette.light],
    [0.4, 1.6, "#e2e8f0"],
    [0.4, 2.4, "#38bdf8"],
    [0.8, 1.2, "#fbbf24"],
    [0, 0.9, palette.light],
  ];
  return [
    piece("stairs", [0.2, 0, 2.2, 2.4], <StairCore />),
    piece(
      "code",
      [3, 0, 7.4, 0.05],
      <g>
        <polygon points={wallY(3, 7.4, 16, 50)} fill="#020617" stroke={palette.main} />
        {lines.map(([indent, length, color], i) => (
          <polygon key={i} points={wallY(3.4 + indent, 3.4 + indent + length, 42 - i * 5.5, 44.5 - i * 5.5)} fill={color} />
        ))}
      </g>,
    ),
    ...[2.8, 5.4].flatMap((x) =>
      [1.3, 3.5].flatMap((y) => [
        piece(`desk-${x}-${y}`, [x, y, x + 2, y + 0.9], <Desk x={x} y={y} screen={palette.light} />),
        piece(`chair-${x}-${y}`, [x + 0.7, y + 1.05, x + 1.3, y + 1.65], <Chair x={x + 0.7} y={y + 1.05} shade={tint(palette)} />),
      ]),
    ),
    ...[0, 1, 2].map((i) =>
      piece(
        `rack-${i}`,
        [8.7 + i, 0.3, 9.55 + i, 1.5],
        <Rack x0={8.7 + i} y0={0.3} x1={9.55 + i} y1={1.5} h={42} palette={palette} seed={i} />,
      ),
    ),
    piece("plant", [0.5, 4.6, 1.1, 5.2], <Plant x={0.8} y={4.9} />),
  ];
}

// FE 프론트 엔지니어: 벽에 웹 화면과 휴대폰 화면 시안, 책상과 소파
function frontFloor(palette: RobotPalette): Piece[] {
  return [
    piece("stairs", [0.2, 0, 2.2, 2.4], <StairCore />),
    piece(
      "mockups",
      [3, 0, 9.2, 0.05],
      <g>
        <polygon points={wallY(3, 7.2, 15, 50)} fill="#f8fafc" />
        <polygon points={wallY(3, 7.2, 45, 50)} fill={palette.main} />
        <polygon points={wallY(3.3, 4.3, 18, 42)} fill={palette.light} />
        <polygon points={wallY(4.6, 6.9, 32, 42)} fill="#cbd5e1" />
        <polygon points={wallY(4.6, 5.6, 18, 29)} fill="#fda4af" />
        <polygon points={wallY(5.9, 6.9, 18, 29)} fill="#7dd3fc" />
        <polygon points={wallY(7.9, 9.2, 15, 48)} fill="#0f172a" stroke={palette.light} />
        <polygon points={wallY(8.05, 9.05, 32, 45)} fill={palette.main} />
        <polygon points={wallY(8.05, 9.05, 19, 29)} fill="#e2e8f0" />
      </g>,
    ),
    ...[3, 5.6].flatMap((x) => [
      piece(`desk-${x}`, [x, 2.4, x + 2, 3.3], <Desk x={x} y={2.4} screen={x === 3 ? "#fda4af" : palette.light} />),
      piece(`chair-${x}`, [x + 0.7, 3.45, x + 1.3, 4.05], <Chair x={x + 0.7} y={3.45} shade={tint(palette)} />),
    ]),
    piece(
      "sofa",
      [10.4, 0.6, 11.7, 3.4],
      <g>
        <Box x0={10.4} y0={0.6} x1={11.7} y1={3.4} h={8} shade={tint(palette)} />
        <Box x0={11.4} y0={0.6} x1={11.7} y1={3.4} z0={8} h={10} shade={tint(palette)} />
      </g>,
    ),
    piece("coffee", [9.2, 1.4, 9.9, 2.6], <Box x0={9.2} y0={1.4} x1={9.9} y1={2.6} h={5} shade={WOOD} />),
    piece("plant-a", [0.5, 4.6, 1.1, 5.2], <Plant x={0.8} y={4.9} size={1.1} />),
    piece("plant-b", [11, 4.7, 11.6, 5.3], <Plant x={11.3} y={5} size={1.2} />),
  ];
}

function roofTerrace(sign: string): Piece[] {
  const [beaconX, beaconY] = px(1.1, 1.2, 44);
  const [signX, signY] = px(8.55, 0.2, 31);
  const greenhouse = (
    <g>
      <Plant x={3.3} y={0.9} size={0.8} />
      <Plant x={4.6} y={0.9} size={0.9} />
      <Plant x={5.8} y={0.9} size={0.8} />
      <Box x0={3.2} y0={1.9} x1={5.8} y1={2.5} h={6} shade={WOOD} />
      <polygon points={poly([6.6, 0, 0], [6.6, 3.2, 0], [6.6, 3.2, 38], [6.6, 1.6, 46], [6.6, 0, 38])} fill="#bae6fd" opacity={0.14} />
      <polygon points={poly([2.4, 3.2, 0], [6.6, 3.2, 0], [6.6, 3.2, 38], [2.4, 3.2, 38])} fill="#bae6fd" opacity={0.1} />
      <polygon points={poly([2.4, 0, 38], [6.6, 0, 38], [6.6, 1.6, 46], [2.4, 1.6, 46])} fill="#e0f2fe" opacity={0.14} />
      <polygon points={poly([2.4, 3.2, 38], [6.6, 3.2, 38], [6.6, 1.6, 46], [2.4, 1.6, 46])} fill="#e0f2fe" opacity={0.22} />
      <g stroke="#e2e8f0" strokeOpacity={0.6} fill="none">
        <polyline points={poly([2.4, 3.2, 0], [2.4, 3.2, 38], [6.6, 3.2, 38], [6.6, 3.2, 0])} />
        <polyline points={poly([6.6, 3.2, 38], [6.6, 1.6, 46], [6.6, 0, 38], [6.6, 0, 0])} />
        <polyline points={poly([2.4, 3.2, 38], [2.4, 1.6, 46], [6.6, 1.6, 46])} />
        {[3.1, 3.8, 4.5, 5.2, 5.9].map((x) => (
          <polyline key={x} points={poly([x, 3.2, 0], [x, 3.2, 38], [x, 1.6, 46])} strokeOpacity={0.3} />
        ))}
      </g>
    </g>
  );

  return [
    piece(
      "core",
      [0, 0, 2.2, 2.4],
      <g>
        <Box x0={0} y0={0} x1={2.2} y1={2.4} h={44} shade={WHITE} />
        <polygon points={poly([0.7, 2.41, 0], [1.5, 2.41, 0], [1.5, 2.41, 24], [0.7, 2.41, 24])} fill="#1e293b" />
        <line x1={beaconX} y1={beaconY} x2={beaconX} y2={beaconY - 22} stroke="#94a3b8" strokeWidth={2} />
        <circle cx={beaconX} cy={beaconY - 24} r={4} fill="#34d399">
          <animate attributeName="opacity" values="1;0.25;1" dur="1.4s" repeatCount="indefinite" />
        </circle>
      </g>,
    ),
    piece("greenhouse", [2.4, 0, 6.6, 3.2], greenhouse),
    piece(
      "sign",
      [8.2, 0, 11.7, 0.3],
      <g>
        {[8.6, 11.3].map((x) => {
          const [ax, ay] = px(x, 0.2, 0);
          return <line key={x} x1={ax} y1={ay} x2={ax} y2={ay - 24} stroke="#64748b" strokeWidth={1.5} />;
        })}
        <polygon points={poly([8.2, 0.2, 24], [11.7, 0.2, 24], [11.7, 0.2, 40], [8.2, 0.2, 40])} fill="#020617" stroke="#34d399" strokeOpacity={0.7} />
        <text
          transform={`matrix(0.894 0.447 0 1 ${signX} ${signY})`}
          fontSize={10}
          fontWeight={800}
          letterSpacing={3}
          fill="#a7f3d0"
        >
          {sign}
        </text>
      </g>,
    ),
    piece("parasol-a", [6.5, 1.1, 9.1, 3.7], <Parasol x={7.8} y={2.4} canopy={["#f1f5f9", "#cbd5e1"]} />),
    piece("parasol-b", [8.9, 3.3, 11.5, 5.9], <Parasol x={10.2} y={4.6} canopy={["#fde68a", "#f59e0b"]} />),
    piece("parasol-c", [3.9, 4, 6.5, 6.6], <Parasol x={5.2} y={5.3} canopy={["#f1f5f9", "#cbd5e1"]} />),
    piece(
      "planter-front",
      [0.5, 6.2, 3.6, 6.8],
      <g>
        <Box x0={0.5} y0={6.2} x1={3.6} y1={6.8} h={7} shade={STEEL} />
        {[0.9, 1.6, 2.3, 3.0].map((x) => {
          const [cx, cy] = px(x, 6.5, 11);
          return <circle key={x} cx={cx} cy={cy} r={5} fill={x % 1.4 < 0.7 ? "#16a34a" : "#22c55e"} />;
        })}
      </g>,
    ),
    piece(
      "planter-side",
      [11.2, 0.6, 11.8, 3],
      <g>
        <Box x0={11.2} y0={0.6} x1={11.8} y1={3} h={7} shade={STEEL} />
        {[1, 1.8, 2.6].map((y) => {
          const [cx, cy] = px(11.5, y, 11);
          return <circle key={y} cx={cx} cy={cy} r={5} fill="#22c55e" />;
        })}
      </g>,
    ),
  ];
}

function interiorFor(id: string, palette: RobotPalette): Piece[] {
  if (id === "plan") return lobbyFloor(palette);
  if (id === "data") return dataFloor(palette);
  if (id === "analysis") return analysisFloor(palette);
  if (id === "mail") return mailFloor(palette);
  if (id === "team-aa") return architectFloor(palette);
  if (id === "team-dba") return dataFloor(palette);
  if (id === "team-dev") return serverDevFloor(palette);
  if (id === "team-fe") return frontFloor(palette);
  return [piece("stairs", [0.2, 0, 2.2, 2.4], <StairCore />)];
}

// ─── 층별 구역 ─────────────────────────────────────────────
// 각 층을 x축으로 나눈 구역. 칸막이는 앞쪽 통로에만 낮게 세워 뒤쪽 가구를 가리지 않는다.
type Zone = { name: string; x0: number; x1: number; labelX?: number };
type Divider = { x: number; y0: number; y1: number };
type FloorZones = { zones: Zone[]; dividers: Divider[] };

const FLOOR_ZONES: Record<string, FloorZones> = {
  plan: {
    zones: [
      { name: "라운지", x0: 0, x1: 4.2, labelX: 0.75 },
      { name: "안내 데스크", x0: 4.2, x1: 9.8 },
      { name: "출입구", x0: 9.8, x1: 12 },
    ],
    dividers: [
      { x: 4.2, y0: 4.4, y1: 6.9 },
      { x: 9.8, y0: 4.6, y1: 6.9 },
    ],
  },
  data: {
    zones: [
      { name: "작업석", x0: 0, x1: 5.7 },
      { name: "서버실", x0: 5.7, x1: 12 },
    ],
    dividers: [{ x: 5.7, y0: 4.6, y1: 6.9 }],
  },
  analysis: {
    zones: [
      { name: "브리핑", x0: 0, x1: 2.5 },
      { name: "분석 데스크", x0: 2.5, x1: 9.8 },
      { name: "휴게 라운지", x0: 9.8, x1: 12 },
    ],
    dividers: [
      { x: 2.5, y0: 5.4, y1: 6.9 },
      { x: 9.8, y0: 4, y1: 6.9 },
    ],
  },
  mail: {
    zones: [
      { name: "자료실", x0: 0, x1: 3.4 },
      { name: "회의실", x0: 3.4, x1: 9.6 },
      { name: "우편함", x0: 9.6, x1: 12 },
    ],
    dividers: [
      { x: 3.4, y0: 4.8, y1: 6.9 },
      { x: 9.6, y0: 4.8, y1: 6.9 },
    ],
  },
  "team-aa": { zones: [{ name: "설계실", x0: 0, x1: 12, labelX: 3 }], dividers: [] },
  "team-dba": {
    zones: [
      { name: "작업석", x0: 0, x1: 5.7 },
      { name: "DB 서버실", x0: 5.7, x1: 12 },
    ],
    dividers: [{ x: 5.7, y0: 4.6, y1: 6.9 }],
  },
  "team-dev": { zones: [{ name: "서버 개발실", x0: 0, x1: 12, labelX: 3 }], dividers: [] },
  "team-fe": { zones: [{ name: "화면 개발실", x0: 0, x1: 12, labelX: 3 }], dividers: [] },
};

function dividerPieces(id: string, palette: RobotPalette): Piece[] {
  return (FLOOR_ZONES[id]?.dividers ?? []).map((d) =>
    piece(
      `divider-${d.x}`,
      [d.x - 0.08, d.y0, d.x + 0.08, d.y1],
      <Box x0={d.x - 0.08} y0={d.y0} x1={d.x + 0.08} y1={d.y1} h={12} shade={tint(palette)} />,
    ),
  );
}

// 구역 바닥 색과 바닥 앞쪽에 칠한 구역 이름. 가구보다 먼저 그린다.
function ZoneMarks({ id, palette }: { id: string; palette: RobotPalette }) {
  const zones = FLOOR_ZONES[id]?.zones ?? [];
  return (
    <g>
      {zones.map((zone, i) => (
        <polygon
          key={`floor-${zone.name}`}
          points={poly([zone.x0 + 0.1, 0.1, 0], [zone.x1 - 0.1, 0.1, 0], [zone.x1 - 0.1, ROOM_Y - 0.1, 0], [zone.x0 + 0.1, ROOM_Y - 0.1, 0])}
          fill={palette.main}
          opacity={i % 2 === 0 ? 0.07 : 0.14}
        />
      ))}
      {zones.map((zone) => {
        const [tx, ty] = px(zone.labelX ?? (zone.x0 + zone.x1) / 2, 6.6);
        return (
          <text
            key={`label-${zone.name}`}
            transform={`matrix(0.894 0.447 -0.894 0.447 ${tx} ${ty})`}
            textAnchor="middle"
            fontSize={7}
            fontWeight={700}
            letterSpacing={1}
            fill={palette.light}
            opacity={0.6}
          >
            {zone.name}
          </text>
        );
      })}
    </g>
  );
}

// ─── 층별 에이전트 자리 (x, y) ─────────────────────────────
// 첫 번째 자리가 그 층의 담당 에이전트다. 나머지는 같은 팀 동료.
const SPOTS: Record<string, [number, number][]> = {
  plan: [[6.8, 4], [3, 3.6], [10.9, 3]],
  data: [[3.6, 5.6], [8.2, 4.6]],
  analysis: [[6.2, 5.8], [1.3, 4.4], [10.9, 4.4]],
  mail: [[6.5, 5.6], [1.8, 4.8], [10.6, 2.6]],
  // 작업빌딩은 한 층을 한 명이 쓴다. 꼭대기 프로젝트실은 다 같이 쓰는 빈 층이다.
  "team-aa": [[8.4, 5.4]],
  "team-dba": [[8.2, 4.9]],
  "team-dev": [[9.2, 4.6]],
  "team-fe": [[7.6, 5.4]],
  team: [],
};

const DEFAULT_SPOTS: [number, number][] = [[6, 5], [3, 5]];

// 로봇 SVG(124x156)의 발 위치 (60,136)이 바닥 좌표에 오도록 맞춘다.
const ROBOT_W = 34;
const ROBOT_H = (ROBOT_W * 156) / 124;
const FOOT_X = (60 * ROBOT_W) / 124;
const FOOT_Y = (136 * ROBOT_H) / 156;

function StandingAgent({ floor, index, x, y }: { floor: HqFloor; index: number; x: number; y: number }) {
  const [sx, sy] = px(x, y);
  return (
    <svg x={sx - FOOT_X} y={sy - FOOT_Y} width={ROBOT_W} height={ROBOT_H} overflow="visible">
      <AgentRobot
        id={`hq-${floor.id}-${index}`}
        palette={floor.palette}
        gear={floor.gear}
        item={floor.item}
        delay={floor.level * 0.4 + index * 0.3}
        showFloor={false}
      />
    </svg>
  );
}

function agentPieces(floor: HqFloor): Piece[] {
  return (SPOTS[floor.id] ?? DEFAULT_SPOTS).map(([x, y], index) => {
    const body = <StandingAgent floor={floor} index={index} x={x} y={y} />;
    const linked = index === 0 && floor.href;
    return piece(
      `agent-${index}`,
      [x - 0.3, y - 0.3, x + 0.3, y + 0.3],
      linked ? (
        <Link href={floor.href ?? ""} aria-label={`${floor.name} - 관리 페이지로 이동`} className="cursor-pointer">
          <title>{`${floor.name} 관리 페이지로 이동`}</title>
          {body}
        </Link>
      ) : (
        body
      ),
    );
  });
}

// 담당 에이전트 머리 위 이름표. 가구에 가려지지 않게 맨 마지막에 그린다.
const TAG_W = 68;
const TAG_H = 21;

function NameTag({ floor }: { floor: HqFloor }) {
  const spot = SPOTS[floor.id]?.[0];
  if (!floor.role || !spot) return null;
  const [sx, sy] = px(...spot);
  const top = sy - FOOT_Y - TAG_H - 2;
  return (
    <g textAnchor="middle">
      <rect x={sx - TAG_W / 2} y={top} width={TAG_W} height={TAG_H} rx={4} fill="#020617" fillOpacity={0.88} stroke={floor.palette.main} />
      <text x={sx} y={top + 9} fontSize={8} fontWeight={800} fill="#ffffff">
        {floor.name}
      </text>
      <text x={sx} y={top + 17.5} fontSize={6.5} fontWeight={600} fill={floor.palette.light}>
        {floor.role}
      </text>
    </g>
  );
}

// ─── 층 껍데기(벽, 바닥, 앞 유리) ──────────────────────────
function FloorShell({
  offset,
  onRight,
  palette,
  label,
  roof = false,
  children,
}: {
  offset: number;
  onRight: boolean;
  palette: RobotPalette;
  label: string;
  roof?: boolean;
  children: ReactNode;
}) {
  const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const ys = [1, 2, 3, 4, 5, 6];
  const planks = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5];
  const glassHeight = roof ? 14 : 20;
  // 층 번호는 건물 바깥쪽 모서리에 붙인다.
  const [cornerX, labelY] = onRight ? px(ROOM_X, 0) : px(0, ROOM_Y);
  const labelX = onRight ? cornerX + 22 : cornerX - 22;

  return (
    <g transform={`translate(${onRight ? FLOOR_SHIFT : 0} ${offset})`}>
      {!roof && (
        <g>
          <polygon points={poly([0, 0, 0], [0, ROOM_Y, 0], [0, ROOM_Y, WALL], [0, 0, WALL])} fill="#1b2538" />
          <polygon points={poly([0, 0, 0], [ROOM_X, 0, 0], [ROOM_X, 0, WALL], [0, 0, WALL])} fill="#141d2e" />
          <polygon points={wallX(2.6, 6.6, 16, 52)} fill={palette.light} opacity={0.12} />
          <polygon points={wallY(2.6, 11.5, 16, 52)} fill={palette.light} opacity={0.09} />
          <g stroke="rgba(255,255,255,0.14)">
            {[3.6, 4.6, 5.6].map((y) => {
              const [ax, ay] = px(0.04, y, 16);
              return <line key={y} x1={ax} y1={ay} x2={ax} y2={ay - 36} />;
            })}
            {[4.1, 5.6, 7.1, 8.6, 10.1].map((x) => {
              const [ax, ay] = px(x, 0.04, 16);
              return <line key={x} x1={ax} y1={ay} x2={ax} y2={ay - 36} />;
            })}
          </g>
          <polyline
            points={poly([0, ROOM_Y, WALL], [0, 0, WALL], [ROOM_X, 0, WALL])}
            fill="none"
            stroke="#475569"
            strokeWidth={2}
          />
        </g>
      )}

      <polygon points={poly([ROOM_X, 0, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, -SLAB], [ROOM_X, 0, -SLAB])} fill={palette.dark} />
      <polygon points={poly([0, ROOM_Y, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, -SLAB], [0, ROOM_Y, -SLAB])} fill={palette.main} />
      <polygon
        points={poly([0, 0, 0], [ROOM_X, 0, 0], [ROOM_X, ROOM_Y, 0], [0, ROOM_Y, 0])}
        fill={roof ? "#6b4f35" : "#1f2a3d"}
      />
      {roof ? (
        <g stroke="#a47a4f" strokeOpacity={0.45}>
          {planks.map((y) => {
            const [ax, ay] = px(0, y);
            const [bx, by] = px(ROOM_X, y);
            return <line key={y} x1={ax} y1={ay} x2={bx} y2={by} />;
          })}
        </g>
      ) : (
        <g stroke="rgba(255,255,255,0.05)">
          {xs.map((x) => {
            const [ax, ay] = px(x, 0);
            const [bx, by] = px(x, ROOM_Y);
            return <line key={`x${x}`} x1={ax} y1={ay} x2={bx} y2={by} />;
          })}
          {ys.map((y) => {
            const [ax, ay] = px(0, y);
            const [bx, by] = px(ROOM_X, y);
            return <line key={`y${y}`} x1={ax} y1={ay} x2={bx} y2={by} />;
          })}
        </g>
      )}

      {children}

      {/* 앞쪽 유리 난간 */}
      <polygon
        points={poly([0, ROOM_Y, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, glassHeight], [0, ROOM_Y, glassHeight])}
        fill="#e0f2fe"
        opacity={0.06}
      />
      <polygon
        points={poly([ROOM_X, 0, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, glassHeight], [ROOM_X, 0, glassHeight])}
        fill="#e0f2fe"
        opacity={0.08}
      />
      <g stroke={palette.light} strokeOpacity={0.5} fill="none">
        <polyline points={poly([0, ROOM_Y, glassHeight], [ROOM_X, ROOM_Y, glassHeight], [ROOM_X, 0, glassHeight])} />
        {roof && <polyline points={poly([6.6, 0, glassHeight], [ROOM_X, 0, glassHeight])} />}
        {roof && <polyline points={poly([0, 2.4, glassHeight], [0, ROOM_Y, glassHeight])} />}
      </g>
      <g stroke="rgba(255,255,255,0.16)">
        {[0, 2, 4, 6, 8, 10, 12].map((x) => {
          const [ax, ay] = px(x, ROOM_Y, 0);
          return <line key={`fx${x}`} x1={ax} y1={ay} x2={ax} y2={ay - glassHeight} />;
        })}
        {[0, 2, 4, 6].map((y) => {
          const [ax, ay] = px(ROOM_X, y, 0);
          return <line key={`fy${y}`} x1={ax} y1={ay} x2={ax} y2={ay - glassHeight} />;
        })}
      </g>

      <g>
        <rect x={labelX - 14} y={labelY - 7} width={28} height={14} rx={4} fill={palette.light} />
        <text
          x={labelX}
          y={labelY + 3.5}
          textAnchor="middle"
          fontSize={9}
          fontWeight={800}
          fill="#020617"
        >
          {label}
        </text>
      </g>
    </g>
  );
}

const ROOF_PALETTE: RobotPalette = { main: "#64748b", light: "#cbd5e1", dark: "#334155" };

export function HqBuilding({ floors, sign, label }: { floors: HqFloor[]; sign: string; label: string }) {
  const roofLevel = floors.length + 1;
  const viewH = viewHeight(roofLevel);
  // 아래층부터 그려야 위층이 아래층 위로 겹쳐 보인다.
  const ordered = [...floors].sort((a, b) => a.level - b.level);
  const [leftX] = px(0, ROOM_Y);
  const [rightX] = px(ROOM_X, 0);

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${viewH}`}
      className="h-auto w-full"
      role="img"
      aria-label={label}
    >
      <g stroke="rgba(255,255,255,0.12)" strokeDasharray="3 6">
        <line x1={leftX} y1={0} x2={leftX} y2={viewH} />
        <line x1={rightX + FLOOR_SHIFT} y1={0} x2={rightX + FLOOR_SHIFT} y2={viewH} />
      </g>

      {ordered.map((floor) => (
        <FloorShell key={floor.id} offset={floorOffset(floor.level, roofLevel)} onRight={isRightFloor(floor.level)} palette={floor.palette} label={`${floor.level}F`}>
          <ZoneMarks id={floor.id} palette={floor.palette} />
          {paintOrder([
            ...interiorFor(floor.id, floor.palette),
            ...dividerPieces(floor.id, floor.palette),
            ...agentPieces(floor),
          ]).map((p) => (
            <g key={p.key}>{p.node}</g>
          ))}
          <NameTag floor={floor} />
        </FloorShell>
      ))}

      <FloorShell offset={floorOffset(roofLevel, roofLevel)} onRight={isRightFloor(roofLevel)} palette={ROOF_PALETTE} label="RF" roof>
        {paintOrder(roofTerrace(sign)).map((p) => (
          <g key={p.key}>{p.node}</g>
        ))}
      </FloorShell>
    </svg>
  );
}

// ─── 뒷배경: 우주선이 지나가는 밤하늘 ──────────────────────
type Ship = { kind: "saucer" | "shuttle"; y: number; dur: number; begin: number; dir: 1 | -1; scale: number; glow: string; opacity: number };

const SHIPS: Ship[] = [
  { kind: "saucer", y: 180, dur: 34, begin: -6, dir: 1, scale: 1.1, glow: "#a78bfa", opacity: 0.55 },
  { kind: "shuttle", y: 470, dur: 22, begin: -14, dir: -1, scale: 0.9, glow: "#38bdf8", opacity: 0.45 },
  { kind: "saucer", y: 820, dur: 40, begin: -25, dir: -1, scale: 0.7, glow: "#f472b6", opacity: 0.35 },
  { kind: "shuttle", y: 1080, dur: 26, begin: -3, dir: 1, scale: 1, glow: "#34d399", opacity: 0.45 },
  { kind: "saucer", y: 1360, dur: 30, begin: -18, dir: 1, scale: 0.85, glow: "#fbbf24", opacity: 0.4 },
  { kind: "shuttle", y: 300, dur: 48, begin: -30, dir: 1, scale: 0.55, glow: "#c4b5fd", opacity: 0.3 },
];

const STARS = Array.from({ length: 110 }, (_, i) => ({
  x: (i * 137.508) % 1000,
  y: (i * 311.7 + (i % 7) * 53) % 1600,
  r: i % 9 === 0 ? 1.8 : i % 3 === 0 ? 1.2 : 0.8,
  twinkle: i % 6 === 0,
}));

function ShipBody({ ship }: { ship: Ship }) {
  if (ship.kind === "saucer") {
    return (
      <g>
        <rect x={-90} y={-1.5} width={70} height={3} rx={1.5} fill="url(#ship-trail)" />
        <ellipse cx={0} cy={2} rx={26} ry={4} fill="#334155" />
        <ellipse cx={0} cy={0} rx={26} ry={7} fill="#94a3b8" />
        <ellipse cx={0} cy={-5} rx={10} ry={8} fill={ship.glow} opacity={0.8} />
        {[-16, 0, 16].map((x, i) => (
          <circle key={x} cx={x} cy={2} r={1.8} fill={ship.glow}>
            <animate attributeName="opacity" values="1;0.2;1" dur="1s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    );
  }
  return (
    <g>
      <rect x={-80} y={-1.5} width={64} height={3} rx={1.5} fill="url(#ship-trail)" />
      <ellipse cx={-14} cy={0} rx={6} ry={3.5} fill={ship.glow}>
        <animate attributeName="rx" values="6;9;6" dur="0.4s" repeatCount="indefinite" />
      </ellipse>
      <polygon points="-12,-12 4,-3 4,3 -12,12" fill="#475569" />
      <polygon points="28,0 -12,-7 -8,0 -12,7" fill="#cbd5e1" />
      <polygon points="18,-1.5 8,-4 8,0" fill={ship.glow} />
    </g>
  );
}

export function SpaceTraffic() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1000 1600"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="ship-trail" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#a5b4fc" stopOpacity={0} />
          <stop offset="1" stopColor="#e0e7ff" stopOpacity={0.6} />
        </linearGradient>
      </defs>

      {STARS.map((star, i) => (
        <circle key={i} cx={star.x} cy={star.y} r={star.r} fill="#e2e8f0" opacity={0.55}>
          {star.twinkle && (
            <animate attributeName="opacity" values="0.7;0.1;0.7" dur={`${2 + (i % 4)}s`} repeatCount="indefinite" />
          )}
        </circle>
      ))}

      {SHIPS.map((ship, i) => {
        const from = ship.dir === 1 ? -200 : 1200;
        const to = ship.dir === 1 ? 1200 : -200;
        const mid = (from + to) / 2;
        return (
          <g key={i} opacity={ship.opacity}>
            <animateTransform
              attributeName="transform"
              type="translate"
              values={`${from} ${ship.y};${mid} ${ship.y - 40};${to} ${ship.y + 10}`}
              dur={`${ship.dur}s`}
              begin={`${ship.begin}s`}
              repeatCount="indefinite"
            />
            <g transform={`scale(${ship.dir * ship.scale} ${ship.scale})`}>
              <ShipBody ship={ship} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
