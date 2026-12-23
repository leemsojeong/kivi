import type { ReactNode } from "react";
import { PersonSprite, PixelArt, characterFor } from "@/components/office-character";
import type { TeamOfficeMember } from "@/lib/api";

// 위에서 내려다본 픽셀 사무실. 좌표 단위는 모두 이 viewBox 기준이다.
const VIEW_W = 1296;
const VIEW_H = 742;
const ROOM_W = 392;
const ROOM_H = 258;

type Side = "left" | "right";
type Room = { team: string; x: number; y: number; floor: string; side: Side };

const ROOMS: Room[] = [
  { team: "1팀", x: 46, y: 36, floor: "#c9dcb1", side: "left" },
  { team: "2팀", x: 860, y: 36, floor: "#bcdcec", side: "right" },
  { team: "3팀", x: 46, y: 314, floor: "#f5d29b", side: "left" },
  { team: "4팀", x: 860, y: 314, floor: "#d8c5ea", side: "right" },
];
const INSTRUCTOR_TEAM = "0팀";

function Plant({ x, y }: { x: number; y: number }) {
  const rows = [
    "....oo.....",
    "...oggo.oo.",
    ".ooogGoogGo",
    "oggogGoggo.",
    "ogGgggGgo..",
    ".ooggggoo..",
    "..oogGggo..",
    "...oggo....",
    "..tttttt...",
    "..tTTTTt...",
    "..tTTTTt...",
    "...tTTt....",
    "...tttt....",
  ];
  return <PixelArt x={x} y={y} size={3.3} rows={rows} colors={{ o: "#2f5d2f", g: "#4f9a45", G: "#86c765", t: "#a9764f", T: "#fbe3bd" }} />;
}

const BOOK_COLORS = ["#5b9bb0", "#d9a441", "#7a4a35", "#8fc0c9", "#c96f4a"];

function Bookshelf({ x, y }: { x: number; y: number }) {
  return (
    <g shapeRendering="crispEdges">
      <rect x={x} y={y} width={35} height={69} fill="#5f3a2c" />
      {[0, 1, 2].map((shelf) => (
        <g key={shelf}>
          <rect x={x + 4} y={y + 4 + shelf * 21} width={27} height={18} fill="#3a2320" />
          {[0, 1, 2, 3, 4].map((book) => {
            const height = 11 + ((book * 5 + shelf * 3) % 6);
            return (
              <rect
                key={book}
                x={x + 5 + book * 5}
                y={y + 22 + shelf * 21 - height}
                width={4}
                height={height}
                fill={BOOK_COLORS[(book + shelf * 2) % BOOK_COLORS.length]}
              />
            );
          })}
          <rect x={x + 2} y={y + 22 + shelf * 21} width={31} height={3} fill="#c0794f" />
        </g>
      ))}
    </g>
  );
}

function WindowPane({ x, y }: { x: number; y: number }) {
  return (
    <g shapeRendering="crispEdges">
      <rect x={x} y={y} width={71} height={25} fill="#8a6450" />
      {[2, 37].map((dx) => (
        <g key={dx}>
          <rect x={x + dx} y={y + 2} width={32} height={21} fill="#79c6d8" />
          <polygon points={`${x + dx + 6},${y + 23} ${x + dx + 18},${y + 2} ${x + dx + 26},${y + 2} ${x + dx + 14},${y + 23}`} fill="#c9eef3" />
        </g>
      ))}
    </g>
  );
}

function Sign({ cx, y, children }: { cx: number; y: number; children: string }) {
  const width = children.length * 14 + 26;
  return (
    <g>
      <rect x={cx - width / 2} y={y} width={width} height={33} rx={4} fill="#7a4a35" />
      <rect x={cx - width / 2 + 2} y={y + 2} width={width - 4} height={28} rx={3} fill="#2f4238" />
      <text x={cx} y={y + 22} textAnchor="middle" fontSize={16} fontWeight={700} fill="#fff4d6">
        {children}
      </text>
    </g>
  );
}

function Sofa({ x, y }: { x: number; y: number }) {
  return (
    <g shapeRendering="crispEdges">
      <rect x={x} y={y} width={116} height={42} fill="#2f4f60" />
      <rect x={x + 5} y={y + 3} width={106} height={14} fill="#6d9aa6" />
      <rect x={x + 9} y={y + 19} width={47} height={13} fill="#5f8c9a" />
      <rect x={x + 60} y={y + 19} width={47} height={13} fill="#5f8c9a" />
      <rect x={x + 16} y={y + 8} width={14} height={14} fill="#f5cf98" />
      <rect x={x + 85} y={y + 8} width={14} height={14} fill="#f5cf98" />
      <rect x={x} y={y + 37} width={116} height={5} fill="#5f3a2c" />
    </g>
  );
}

// 책상 가운데 위쪽이 (cx, y)에 오는 한 사람의 자리.
function Seat({ member, cx, y, scale = 1 }: { member: TeamOfficeMember; cx: number; y: number; scale?: number }) {
  const displayName = member.nickname ?? member.name;
  // 긴 닉네임은 옆자리 이름표와 겹치지 않게 줄인다. 전체 이름은 마우스를 올리면 보인다.
  const label = displayName.length > 6 ? `${displayName.slice(0, 5)}…` : displayName;
  const labelWidth = label.length * 14 + 32;
  return (
    <g transform={`translate(${cx} ${y}) scale(${scale})`}>
      <title>{[displayName, member.nickname ? member.name : "", member.role].filter(Boolean).join(" · ")}</title>
      <PersonSprite character={characterFor(member)} x={-6} y={-32} />
      <g shapeRendering="crispEdges">
        <rect x={-48} y={24} width={9} height={12} fill="#5f3a2c" />
        <rect x={39} y={24} width={9} height={12} fill="#5f3a2c" />
        <rect x={-53} y={0} width={106} height={30} fill="#8a5a3b" />
        <rect x={-51} y={2} width={102} height={18} fill="#fbbf74" />
        <rect x={-51} y={20} width={102} height={3} fill="#e09a52" />
        <rect x={32} y={5} width={11} height={12} fill="#fff4d6" />
        <rect x={-41} y={-13} width={33} height={25} fill="#22344a" />
        <rect x={-38} y={-10} width={27} height={19} fill="#3f7f9c" />
        <rect x={-35} y={-6} width={14} height={2} fill="#a5e0e8" />
        <rect x={-35} y={-1} width={19} height={2} fill="#a5e0e8" />
        <rect x={-28} y={12} width={8} height={4} fill="#22344a" />
      </g>
      <g transform="translate(14 40)">
        <rect
          x={-labelWidth / 2}
          y={-12}
          width={labelWidth}
          height={23}
          rx={5}
          fill={member.is_me ? "#dcfce7" : "#fffaf0"}
          stroke={member.is_me ? "#15803d" : "#d6c3a5"}
          strokeWidth={member.is_me ? 2 : 1}
        />
        <circle cx={-labelWidth / 2 + 11} cy={0} r={4} fill={member.is_me ? "#10b981" : "#94a3b8"} />
        <text x={8} y={5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#2b2230">
          {label}
        </text>
      </g>
    </g>
  );
}

// 4명까지는 두 명씩, 더 많으면 두 줄에 나눠 앉힌다.
function seatPositions(count: number) {
  const perRow = count <= 4 ? 2 : Math.ceil(count / 2);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, count - row * perRow);
    const gap = inRow <= 2 ? 146 : 236 / (inRow - 1);
    return {
      cx: ROOM_W / 2 - 4 + (i % perRow) * gap - ((inRow - 1) * gap) / 2,
      y: row === 0 ? 86 : 198,
      scale: perRow <= 3 ? 1 : 3 / perRow,
    };
  });
}

function ProjectRoom({ room, members }: { room: Room; members: TeamOfficeMember[] }) {
  const left = room.side === "left";
  const seats = seatPositions(members.length);
  // 책장과 화분은 바깥벽 쪽에, 출입구는 가운데 복도 쪽에 둔다.
  const shelfX = left ? 8 : ROOM_W - 43;
  const plantX = left ? 10 : ROOM_W - 46;
  const wide = members.length > 4;
  return (
    <g transform={`translate(${room.x} ${room.y})`}>
      <rect width={ROOM_W} height={ROOM_H + 9} fill="#b07a58" />
      <rect width={ROOM_W} height={ROOM_H} fill="#fff0d0" />
      <rect x={8} y={8} width={ROOM_W - 16} height={ROOM_H - 16} fill={room.floor} />
      <rect x={8} y={8} width={ROOM_W - 16} height={ROOM_H - 16} fill="url(#office-grid)" />
      <rect x={8} y={8} width={ROOM_W - 16} height={16} fill="#00000018" />
      <rect x={left ? ROOM_W - 9 : -1} y={112} width={12} height={60} fill="#f0bd82" />
      <WindowPane x={42} y={1} />
      <WindowPane x={ROOM_W - 113} y={1} />
      <Bookshelf x={shelfX} y={134} />
      <Plant x={plantX} y={wide ? 205 : 34} />
      <Sign cx={ROOM_W / 2} y={20}>{`${room.team} 프로젝트실`}</Sign>
      {members.map((member, i) => (
        <Seat key={member.id} member={member} {...seats[i]} />
      ))}
    </g>
  );
}

function InstructorRoom({ members }: { members: TeamOfficeMember[] }) {
  return (
    <g transform="translate(480 36)">
      <rect width={337} height={169} fill="#8a5a4a" />
      <rect width={337} height={161} fill="#fff0d0" />
      <rect x={8} y={8} width={321} height={145} fill="#79a596" />
      <rect x={59} y={6} width={219} height={37} fill="#22594f" />
      <Bookshelf x={10} y={3} />
      <Bookshelf x={292} y={3} />
      <Plant x={18} y={98} />
      <Plant x={280} y={98} />
      <Sign cx={168} y={10}>
        강사석
      </Sign>
      {members.map((member, i) => (
        <Seat
          key={member.id}
          member={member}
          cx={168 + (i - (members.length - 1) / 2) * 110}
          y={88}
          scale={members.length > 1 ? 0.85 : 1}
        />
      ))}
    </g>
  );
}

function MeetingRoom() {
  const chairs = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const angle = (i * Math.PI) / 4;
    return { x: 163 + Math.round(Math.sin(angle) * 109), y: 172 - Math.round(Math.cos(angle) * 88) };
  });
  return (
    <g transform="translate(485 238)">
      <rect width={327} height={320} rx={30} fill="#7a5575" />
      <rect x={3} y={3} width={321} height={314} rx={27} fill="#f7dba5" />
      <rect x={6} y={6} width={315} height={308} rx={25} fill="#b095b8" />
      <rect x={20} y={20} width={287} height={278} rx={20} fill="#a07aa6" />
      {chairs.map((chair) => (
        <g key={`${chair.x}-${chair.y}`}>
          <rect x={chair.x - 23} y={chair.y - 21} width={46} height={42} rx={7} fill="#74508a" />
          <rect x={chair.x - 16} y={chair.y - 14} width={32} height={28} rx={4} fill="#513a66" />
        </g>
      ))}
      <ellipse cx={163} cy={180} rx={99} ry={81} fill="#8a5a3b" />
      <ellipse cx={163} cy={171} rx={99} ry={81} fill="#b07a4c" />
      <ellipse cx={163} cy={171} rx={95} ry={77} fill="#ffe3b3" />
      <Plant x={145} y={142} />
      <Sign cx={163} y={18}>
        중앙 회의실
      </Sign>
    </g>
  );
}

function Floor({ children }: { children: ReactNode }) {
  return (
    <>
      <defs>
        <pattern id="office-wood" width={96} height={48} patternUnits="userSpaceOnUse">
          <rect width={96} height={48} fill="#f0bd82" />
          <path d="M0 0.5H96M0 12.5H96M0 24.5H96M0 36.5H96" stroke="#dfa566" strokeWidth={1.5} />
          <path d="M20 0V12M68 12V24M40 24V36M84 36V48" stroke="#dfa566" strokeWidth={1.5} />
          <path d="M34 6H54M6 18H22M58 30H78M12 42H34" stroke="#f7cf9c" strokeWidth={2} />
        </pattern>
        <pattern id="office-grid" width={29} height={29} patternUnits="userSpaceOnUse">
          <path d="M0 0.5H29M0.5 0V29" stroke="#ffffff" strokeOpacity={0.4} />
        </pattern>
      </defs>
      <rect x={13} y={14} width={1270} height={715} rx={12} fill="#8a5f48" />
      <rect x={16} y={16} width={1264} height={701} rx={10} fill="#ffe3b8" />
      <rect x={28} y={30} width={1240} height={674} fill="url(#office-wood)" />
      {children}
    </>
  );
}

export function OfficeMap({ members }: { members: TeamOfficeMember[] }) {
  const inTeam = (team: string) => members.filter((member) => member.team === team);
  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className="h-auto w-full min-w-[860px]"
      role="group"
      aria-label="팀 프로젝트실 배치도. 팀별 방과 강사석, 중앙 회의실, 공용 로비가 있습니다."
    >
      <Floor>
        {ROOMS.map((room) => (
          <ProjectRoom key={room.team} room={room} members={inTeam(room.team)} />
        ))}
        <InstructorRoom members={inTeam(INSTRUCTOR_TEAM)} />
        <MeetingRoom />
        <Plant x={54} y={621} />
        <Sofa x={120} y={631} />
        <Plant x={262} y={621} />
        <Plant x={997} y={621} />
        <Sofa x={1061} y={631} />
        <Plant x={1204} y={621} />
        <Sign cx={648} y={634}>
          공용 로비
        </Sign>
        <rect x={573} y={704} width={150} height={24} fill="#5f463f" />
        <rect x={583} y={704} width={130} height={16} fill="#b98d62" />
      </Floor>
    </svg>
  );
}
