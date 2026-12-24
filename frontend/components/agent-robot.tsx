export type RobotPalette = {
  main: string;
  light: string;
  dark: string;
};

export type RobotGear = "antenna" | "dish" | "bell" | "propeller" | "cap";
export type RobotItem = "clipboard" | "cube" | "chart" | "envelope";

const DEPTH = 7;
const EYE_COLOR = "#67e8f9";
const CAP_PALETTE: RobotPalette = { main: "#ef4444", light: "#fca5a5", dark: "#991b1b" };

function Voxel({
  x,
  y,
  w,
  h,
  palette,
  pattern,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  palette: RobotPalette;
  pattern?: string;
}) {
  const d = DEPTH;
  return (
    <g>
      <polygon points={`${x},${y} ${x + d},${y - d} ${x + w + d},${y - d} ${x + w},${y}`} fill={palette.light} />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - d} ${x + w + d},${y + h - d} ${x + w},${y + h}`}
        fill={palette.dark}
      />
      <rect x={x} y={y} width={w} height={h} fill={palette.main} />
      {pattern && <rect x={x} y={y} width={w} height={h} fill={`url(#${pattern})`} />}
    </g>
  );
}

function Gear({ gear, palette }: { gear: RobotGear; palette: RobotPalette }) {
  if (gear === "antenna") {
    return (
      <g>
        <line x1={63} y1={28} x2={63} y2={12} stroke={palette.dark} strokeWidth={3} />
        <circle cx={63} cy={10} r={5} fill={palette.light}>
          <animate attributeName="opacity" values="1;0.35;1" dur="1.6s" repeatCount="indefinite" />
        </circle>
      </g>
    );
  }
  if (gear === "dish") {
    return (
      <g>
        <line x1={63} y1={28} x2={68} y2={16} stroke={palette.dark} strokeWidth={3} />
        <ellipse cx={70} cy={13} rx={12} ry={5} transform="rotate(-25 70 13)" fill={palette.light} />
        <circle cx={70} cy={13} r={2} fill={EYE_COLOR}>
          <animate attributeName="opacity" values="1;0.2;1" dur="1.2s" repeatCount="indefinite" />
        </circle>
      </g>
    );
  }
  if (gear === "bell") {
    return (
      <g>
        <path d="M54 29 Q54 15 63 15 Q72 15 72 29 Z" fill="#fbbf24" />
        <rect x={52} y={27} width={22} height={4} rx={1} fill="#d97706" />
        <circle cx={63} cy={13} r={3} fill="#fde68a" />
      </g>
    );
  }
  if (gear === "cap") {
    // 머리 윗부분을 덮는 빨간 야구 모자. 앞면에 게임 패드의 방향 버튼을 그린다.
    return (
      <g>
        <Voxel x={34} y={18} w={50} h={17} palette={CAP_PALETTE} />
        <circle cx={62} cy={14} r={3} fill={CAP_PALETTE.dark} />
        <rect x={56} y={24} width={10} height={3.5} rx={0.8} fill="#ffffff" />
        <rect x={59.25} y={20.75} width={3.5} height={10} rx={0.8} fill="#ffffff" />
        <Voxel x={24} y={35} w={62} h={4} palette={CAP_PALETTE} />
      </g>
    );
  }
  return (
    <g>
      <line x1={63} y1={28} x2={63} y2={17} stroke={palette.dark} strokeWidth={3} />
      <g transform="translate(63 16)">
        <g>
          <animateTransform
            attributeName="transform"
            type="scale"
            values="1 1;0.1 1;1 1"
            dur="0.6s"
            repeatCount="indefinite"
          />
          <rect x={-15} y={-2.5} width={30} height={5} rx={2.5} fill={palette.light} />
        </g>
      </g>
      <circle cx={63} cy={16} r={3} fill={palette.dark} />
    </g>
  );
}

function Item({ item, palette }: { item: RobotItem; palette: RobotPalette }) {
  if (item === "clipboard") {
    return (
      <g>
        <rect x={13} y={96} width={18} height={22} rx={2} fill="#f8fafc" stroke="#cbd5e1" />
        <rect x={18} y={94} width={8} height={4} rx={1} fill={palette.dark} />
        <line x1={16} y1={104} x2={28} y2={104} stroke="#94a3b8" strokeWidth={1.5} />
        <line x1={16} y1={109} x2={28} y2={109} stroke="#94a3b8" strokeWidth={1.5} />
        <line x1={16} y1={114} x2={24} y2={114} stroke="#94a3b8" strokeWidth={1.5} />
      </g>
    );
  }
  if (item === "cube") {
    return (
      <g>
        <Voxel x={13} y={102} w={14} h={14} palette={{ main: "#e0f2fe", light: "#ffffff", dark: "#7dd3fc" }} />
        <text x={20} y={113} textAnchor="middle" fontSize={8} fontWeight={700} fill={palette.dark}>
          01
        </text>
      </g>
    );
  }
  if (item === "chart") {
    return (
      <g>
        <rect x={11} y={97} width={22} height={20} rx={2} fill="#0b1220" stroke={palette.light} />
        <rect x={15} y={108} width={4} height={6} fill={palette.light} />
        <rect x={20} y={104} width={4} height={10} fill={palette.main} />
        <rect x={25} y={100} width={4} height={14} fill={EYE_COLOR} />
      </g>
    );
  }
  return (
    <g>
      <rect x={10} y={101} width={24} height={16} rx={1.5} fill="#f8fafc" stroke="#cbd5e1" />
      <path d="M10 102 L22 111 L34 102" fill="none" stroke="#cbd5e1" strokeWidth={1.5} />
      <circle cx={22} cy={111} r={3} fill="#ef4444" />
    </g>
  );
}

export function AgentRobot({
  id,
  palette,
  gear,
  item,
  delay = 0,
  showFloor = true,
}: {
  id: string;
  palette: RobotPalette;
  gear: RobotGear;
  item: RobotItem;
  delay?: number;
  showFloor?: boolean;
}) {
  const pattern = `voxel-${id}`;
  const white: RobotPalette = { main: "#f1f5f9", light: "#ffffff", dark: "#cbd5e1" };

  return (
    <svg viewBox="0 0 124 156" className="h-full w-full" role="img" aria-hidden="true">
      <defs>
        <pattern id={pattern} width={6} height={6} patternUnits="userSpaceOnUse">
          <path d="M6 0 L0 0 0 6" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={1} />
        </pattern>
      </defs>

      {/* 살구색 타일 바닥 */}
      {showFloor ? (
        <g>
          <polygon points="62,128 112,141 62,154 12,141" fill="#fed7aa" />
          <polygon points="62,128 112,141 62,154 12,141" fill="none" stroke="#fdba74" strokeWidth={1.5} />
          <line x1={37} y1={134.5} x2={87} y2={147.5} stroke="#fdba74" />
          <line x1={87} y1={134.5} x2={37} y2={147.5} stroke="#fdba74" />
          <ellipse cx={64} cy={141} rx={24} ry={5} fill="rgba(15,23,42,0.25)" />
        </g>
      ) : (
        <ellipse cx={60} cy={138} rx={22} ry={5} fill="rgba(2,6,23,0.45)" />
      )}

      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 0;0 -3;0 0"
          dur="2.4s"
          begin={`${delay}s`}
          repeatCount="indefinite"
        />

        {/* 다리 */}
        <Voxel x={63} y={112} w={12} h={18} palette={palette} />
        <Voxel x={45} y={112} w={12} h={18} palette={palette} />
        <Voxel x={61} y={128} w={16} h={8} palette={white} />
        <Voxel x={43} y={128} w={16} h={8} palette={white} />

        {/* 뒤쪽 팔 */}
        <Voxel x={81} y={84} w={10} h={24} palette={palette} />

        {/* 몸통 */}
        <Voxel x={38} y={80} w={43} h={34} palette={palette} pattern={pattern} />
        <rect x={46} y={88} width={27} height={17} rx={2} fill="#f8fafc" />
        <rect x={50} y={93} width={11} height={3} rx={1} fill={palette.main} />
        <circle cx={67} cy={96.5} r={2.5} fill={EYE_COLOR}>
          <animate attributeName="opacity" values="1;0.3;1" dur="2s" begin={`${delay}s`} repeatCount="indefinite" />
        </circle>

        {/* 목, 귀 */}
        <Voxel x={52} y={74} w={15} h={7} palette={white} />
        <Voxel x={88} y={48} w={6} h={14} palette={white} />

        {/* 머리 */}
        <Voxel x={30} y={34} w={58} h={42} palette={palette} pattern={pattern} />
        <rect x={36} y={40} width={46} height={30} rx={4} fill="#0b1220" />
        <rect x={36} y={40} width={46} height={30} rx={4} fill="none" stroke="rgba(255,255,255,0.15)" />
        <g fill={EYE_COLOR}>
          <animate
            attributeName="opacity"
            values="1;1;0.1;1"
            keyTimes="0;0.92;0.96;1"
            dur="3.6s"
            begin={`${delay}s`}
            repeatCount="indefinite"
          />
          <rect x={44} y={49} width={9} height={10} rx={1.5} />
          <rect x={65} y={49} width={9} height={10} rx={1.5} />
          <rect x={45} y={50} width={3} height={3} fill="#ffffff" />
          <rect x={66} y={50} width={3} height={3} fill="#ffffff" />
        </g>
        <rect x={55} y={63} width={8} height={2} rx={1} fill={EYE_COLOR} opacity={0.6} />
        <Voxel x={24} y={48} w={6} h={14} palette={white} />

        <Gear gear={gear} palette={palette} />

        {/* 앞쪽 팔 + 든 물건 */}
        <Voxel x={27} y={84} w={10} h={24} palette={palette} />
        <Item item={item} palette={palette} />
      </g>
    </svg>
  );
}
