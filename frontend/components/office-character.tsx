import type { TeamOfficeMember } from "@/lib/api";

// ─── 픽셀 그림 ─────────────────────────────────────────────
// 글자 하나가 픽셀 하나다. "."은 빈칸.
const FACE = [
  "..ohhhhhhhho..",
  "..ohhssssshho.",
  "..ohssssssho..",
  "..ohsessesho..",
  "..oosssssso...",
  "...osspsso....",
];
const BODY = [
  "...ocwwwco....",
  "..occcwccco...",
  ".occccccccco..",
  ".occccccccco..",
  ".oscccccccso..",
  ".oscccccccso..",
];
const HAIR_TOP: Record<string, string[]> = {
  short: ["....oooooo....", "...ohhHHhho...", "..ohhHhhhhho.."],
  bun: [".....ohho.....", "....ohHHho....", "..oohhhhhhoo.."],
  cap: ["....oooooo....", "...okkKKkko...", "..okkkkkkkkoo."],
};
type HairStyle = "short" | "long" | "cap" | "bun";
type Character = { name: string; style: HairStyle; hair: [string, string]; shirt: string; cap?: [string, string] };

// 고를 수 있는 캐릭터. 개수를 바꾸면 backend/main.py 의 CHARACTER_COUNT 도 같이 바꾼다.
export const CHARACTERS: Character[] = [
  { name: "빨간 셔츠 단발", style: "short", hair: ["#3f3a4a", "#5d566b"], shirt: "#e0655f" },
  { name: "초록 셔츠 긴 머리", style: "long", hair: ["#8a5a3b", "#ad7a55"], shirt: "#7fb84a" },
  { name: "파란 모자", style: "cap", hair: ["#3f3a4a", "#5d566b"], shirt: "#e58a3a", cap: ["#4b93c4", "#7fbbe0"] },
  { name: "보라 셔츠 올림머리", style: "bun", hair: ["#5a3a4e", "#7c566d"], shirt: "#a5599c" },
  { name: "노란 셔츠 단발", style: "short", hair: ["#6b4430", "#8d6046"], shirt: "#e2b13c" },
  { name: "하늘 셔츠 긴 머리", style: "long", hair: ["#2f4858", "#4b6b7e"], shirt: "#4f9fb5" },
  { name: "분홍 모자", style: "cap", hair: ["#6b4430", "#8d6046"], shirt: "#7fb84a", cap: ["#c25a86", "#e08bb0"] },
  { name: "주황 셔츠 올림머리", style: "bun", hair: ["#8a5a3b", "#ad7a55"], shirt: "#e58a3a" },
  { name: "하늘 셔츠 단발", style: "short", hair: ["#b98a3e", "#dcb468"], shirt: "#4f9fb5" },
  { name: "보라 셔츠 긴 머리", style: "long", hair: ["#3f3a4a", "#5d566b"], shirt: "#a5599c" },
  { name: "초록 모자", style: "cap", hair: ["#2f4858", "#4b6b7e"], shirt: "#e0655f", cap: ["#4da56b", "#80cc98"] },
  { name: "빨간 셔츠 올림머리", style: "bun", hair: ["#2f4858", "#4b6b7e"], shirt: "#e0655f" },
];

// 아직 고르지 않은 사람은 id로 정한 캐릭터를 보여 준다.
export function characterFor(member: Pick<TeamOfficeMember, "id" | "character">) {
  return member.character ?? member.id % CHARACTERS.length;
}

export function PixelArt({ x, y, size, rows, colors }: { x: number; y: number; size: number; rows: string[]; colors: Record<string, string> }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} shapeRendering="crispEdges">
      {rows.flatMap((row, py) =>
        [...row].map((code, px) => {
          const fill = colors[code];
          return fill ? <rect key={`${px}-${py}`} x={px} y={py} width={1.02} height={1.02} fill={fill} /> : null;
        }),
      )}
    </g>
  );
}

export function PersonSprite({ character, x, y }: { character: number; x: number; y: number }) {
  const { style, hair, shirt, cap } = CHARACTERS[character] ?? CHARACTERS[0];
  const rows = [...HAIR_TOP[style === "long" ? "short" : style], ...FACE, ...BODY];
  const colors = {
    o: "#3b2a2a",
    h: hair[0],
    H: hair[1],
    k: cap?.[0] ?? hair[0],
    K: cap?.[1] ?? hair[1],
    s: "#f3c9a0",
    p: "#d98a7a",
    e: "#2b2230",
    c: shirt,
    w: "#fff7e6",
  };
  return (
    <g>
      <PixelArt x={x} y={y} size={3} rows={rows} colors={colors} />
      {style === "long" && (
        <g fill={hair[0]} shapeRendering="crispEdges">
          <rect x={x + 6} y={y + 21} width={6} height={18} />
          <rect x={x + 30} y={y + 21} width={6} height={18} />
        </g>
      )}
    </g>
  );
}
