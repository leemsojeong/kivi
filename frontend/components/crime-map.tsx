"use client";

import { useEffect, useState } from "react";
import type { DistrictAllocation } from "@/components/simulation-settings";
import { API_URL } from "@/lib/api";

export type DistrictAnalysis = {
  district: string;
  cctv_count: number;
  crime_count: number;
  arrest_count: number;
  population: number;
  police_station_count: number;
  arrest_rate: number;
  crime_per_10k_people: number;
  cctv_per_10k_people: number;
};

type DistrictBoundary = {
  district: string;
  coordinates: number[][];
};

type PoliceStation = {
  station_name: string;
  address: string;
  lat: number;
  lng: number;
  district: string;
};

const WIDTH = 800;
const HEIGHT = 620;
const PADDING = 20;
// 5분위(낮음 → 높음) 색
const COLORS = ["#fee5d9", "#fcae91", "#fb6a4a", "#de2d26", "#a50f15"];
// 신규 배분 대수(적음 → 많음) 색
const ALLOCATION_COLORS = ["#edf8e9", "#bae4b3", "#74c476", "#31a354", "#006d2c"];

type ColorMode = "crime" | "allocation";

// 배분 대수를 최소~최대 사이 5칸(같은 너비)으로 나눠 색 번호(0~4)를 정한다.
function allocationBin(value: number, min: number, max: number) {
  if (max === min) return ALLOCATION_COLORS.length - 1;
  return Math.min(ALLOCATION_COLORS.length - 1, Math.floor(((value - min) / (max - min)) * ALLOCATION_COLORS.length));
}

const METRICS: { key: keyof DistrictAnalysis; label: string; unit: string; highlight?: boolean }[] = [
  { key: "crime_count", label: "범죄 건수 (2021)", unit: "건", highlight: true },
  { key: "crime_per_10k_people", label: "인구 1만 명당 범죄", unit: "건" },
  { key: "arrest_count", label: "검거 건수 (2021)", unit: "건" },
  { key: "cctv_count", label: "CCTV 수 (2025)", unit: "대" },
  { key: "population", label: "인구 (2025)", unit: "명" },
];

function fetchList<T>(path: string): Promise<T[]> {
  return fetch(`${API_URL}${path}`)
    .then((response) => {
      if (!response.ok) throw new Error();
      return response.json();
    })
    .then((data: unknown) => {
      if (!Array.isArray(data)) throw new Error();
      return data as T[];
    });
}

// 경도·위도를 SVG 좌표로 바꾸는 함수를 만든다. 서울 위도에서는 경도 1도가 더 짧아 cos(위도)만큼 줄인다.
function makeProjection(boundaries: DistrictBoundary[]) {
  const points = boundaries.flatMap((item) => item.coordinates);
  const lats = points.map(([, lat]) => lat);
  const lngs = points.map(([lng]) => lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const lngScale = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
  const scale = Math.min(
    (WIDTH - PADDING * 2) / ((maxLng - minLng) * lngScale),
    (HEIGHT - PADDING * 2) / (maxLat - minLat)
  );
  return (lng: number, lat: number) => ({
    x: PADDING + (lng - minLng) * lngScale * scale,
    y: PADDING + (maxLat - lat) * scale,
  });
}

// 다각형의 면적 중심(무게중심)을 구한다. 숫자를 구 한가운데에 놓기 위해 쓴다.
function polygonCenter(points: { x: number; y: number }[]) {
  let area = 0;
  let cx = 0;
  let cy = 0;
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length];
    const cross = point.x * next.y - next.x * point.y;
    area += cross;
    cx += (point.x + next.x) * cross;
    cy += (point.y + next.y) * cross;
  });
  if (area === 0) {
    return {
      x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
      y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
    };
  }
  return { x: cx / (3 * area), y: cy / (3 * area) };
}

// 범죄 건수 순위로 25개 구를 5등분해 각 구의 분위(0~4)를 정한다.
function quintiles(districts: DistrictAnalysis[]) {
  const sorted = [...districts].sort((a, b) => a.crime_count - b.crime_count);
  return new Map(
    sorted.map((item, index) => [item.district, Math.floor((index * COLORS.length) / sorted.length)])
  );
}

export function CrimeMap({
  districts,
  allocations,
}: {
  districts: DistrictAnalysis[];
  allocations: DistrictAllocation[] | null;
}) {
  const [boundaries, setBoundaries] = useState<DistrictBoundary[]>([]);
  const [stations, setStations] = useState<PoliceStation[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [colorMode, setColorMode] = useState<ColorMode>("allocation");

  useEffect(() => {
    Promise.all([
      fetchList<DistrictBoundary>("/cctv/boundaries"),
      fetchList<PoliceStation>("/cctv/police-stations"),
    ])
      .then(([boundaryData, stationData]) => {
        setBoundaries(boundaryData);
        setStations(stationData);
      })
      .catch(() => setError("백엔드에서 지도 데이터를 불러오지 못했습니다."));
  }, []);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (boundaries.length === 0 || districts.length === 0) {
    return <p className="text-sm text-muted-foreground">지도를 불러오는 중...</p>;
  }

  const project = makeProjection(boundaries);
  const quintileOf = quintiles(districts);
  const byName = new Map(districts.map((item) => [item.district, item]));
  const topCrime = districts.reduce((top, item) => (item.crime_count > top.crime_count ? item : top));
  const current = byName.get(selected ?? "") ?? topCrime;
  const maxOf = (key: keyof DistrictAnalysis) =>
    Math.max(...districts.map((item) => Number(item[key])));

  // 배분 결과가 있고 '신규 배분'을 고른 경우에만 배분 대수로 색칠한다.
  const allocationOf = new Map((allocations ?? []).map((item) => [item.district, item]));
  const showAllocation = allocations !== null && colorMode === "allocation";
  const allocatedCounts = (allocations ?? []).map((item) => item.allocated_count);
  const minAllocated = allocatedCounts.length ? Math.min(...allocatedCounts) : 0;
  const maxAllocated = allocatedCounts.length ? Math.max(...allocatedCounts) : 0;
  const fillOf = (district: string) => {
    if (showAllocation) {
      const allocation = allocationOf.get(district);
      return allocation === undefined
        ? "#d4d4d4"
        : ALLOCATION_COLORS[allocationBin(allocation.allocated_count, minAllocated, maxAllocated)];
    }
    const quintile = quintileOf.get(district);
    return quintile === undefined ? "#d4d4d4" : COLORS[quintile];
  };
  const currentAllocation = allocationOf.get(current.district);

  const paths = boundaries.map(({ district, coordinates }) => {
    const points = coordinates.map(([lng, lat]) => project(lng, lat));
    return {
      district,
      d: points.map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join("") + "Z",
      center: polygonCenter(points),
    };
  });
  // 선택한 구의 굵은 테두리가 다른 구에 가려지지 않도록 맨 마지막에 그린다.
  const ordered = [
    ...paths.filter((item) => item.district !== current.district),
    ...paths.filter((item) => item.district === current.district),
  ];

  return (
    <div className="flex flex-col gap-3">
      {allocations !== null && (
        <div className="flex gap-2" role="group" aria-label="지도 색 기준">
          {(
            [
              { value: "allocation", label: "신규 배분 대수" },
              { value: "crime", label: "범죄 건수" },
            ] as const
          ).map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={colorMode === value}
              onClick={() => setColorMode(value)}
              className={`rounded-lg px-3 py-1.5 text-sm ring-1 ${
                colorMode === value
                  ? "bg-foreground font-semibold text-background ring-foreground"
                  : "ring-foreground/15 hover:bg-muted"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-[1fr_260px]">
        <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={showAllocation ? "서울 자치구별 신규 CCTV 배분 지도" : "서울 자치구별 범죄 건수 지도"}
            className="h-auto w-full"
          >
            {ordered.map(({ district, d }) => {
              const isCurrent = district === current.district;
              return (
                <path
                  key={district}
                  d={d}
                  fill={fillOf(district)}
                  stroke={isCurrent ? "#262626" : "white"}
                  strokeWidth={isCurrent ? 4 : 1.5}
                  strokeLinejoin="round"
                  className="cursor-pointer"
                  onClick={() => setSelected(district)}
                >
                  <title>{district}</title>
                </path>
              );
            })}
            {stations.map((station) => {
              const { x, y } = project(station.lng, station.lat);
              return (
                <circle
                  key={station.station_name}
                  cx={x}
                  cy={y}
                  r={6}
                  fill="#171717"
                  stroke="white"
                  strokeWidth={2}
                  className="pointer-events-none"
                >
                  <title>{station.station_name}</title>
                </circle>
              );
            })}
            {showAllocation &&
              paths.map(({ district, center }) => {
                const allocation = allocationOf.get(district);
                if (!allocation) return null;
                const dark = allocationBin(allocation.allocated_count, minAllocated, maxAllocated) >= 3;
                return (
                  <text
                    key={district}
                    x={center.x}
                    y={center.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={22}
                    fontWeight={700}
                    fill={dark ? "white" : "#14532d"}
                    stroke={dark ? "#14532d" : "white"}
                    strokeWidth={4}
                    paintOrder="stroke"
                    className="pointer-events-none tabular-nums"
                  >
                    {allocation.allocated_count.toLocaleString()}
                  </text>
                );
              })}
          </svg>
        </div>

        <aside aria-label="선택한 자치구 지표" className="flex flex-col gap-5 rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <h3 className="font-semibold">{current.district}</h3>
          {currentAllocation && (
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-sm font-semibold">
                <span>신규 배분</span>
                <span className="tabular-nums">{currentAllocation.allocated_count.toLocaleString()}대</span>
              </div>
              <div className="h-2 rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-emerald-600"
                  style={{
                    width: `${maxAllocated ? (currentAllocation.allocated_count / maxAllocated) * 100 : 0}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                예상 추가 검거 {currentAllocation.expected_arrest_gain.toLocaleString()}건
              </p>
            </div>
          )}
          {METRICS.map(({ key, label, unit, highlight }) => {
            const value = Number(current[key]);
            const max = maxOf(key);
            return (
              <div key={key} className="flex flex-col gap-2">
                <div className={`flex justify-between text-sm ${highlight ? "font-semibold" : ""}`}>
                  <span>{label}</span>
                  <span className="tabular-nums">
                    {value.toLocaleString()}
                    {unit}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className={`h-2 rounded-full ${highlight ? "bg-red-600" : "bg-slate-500"}`}
                    style={{ width: `${max ? (value / max) * 100 : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
          <p className="text-xs text-muted-foreground">막대 길이는 25개 구 중 최댓값 대비 비율입니다.</p>
        </aside>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        {showAllocation ? (
          <div className="flex items-center gap-1.5">
            <span className="tabular-nums">{minAllocated.toLocaleString()}대</span>
            {ALLOCATION_COLORS.map((color) => (
              <span key={color} className="size-4 rounded-sm" style={{ backgroundColor: color }} />
            ))}
            <span className="tabular-nums">{maxAllocated.toLocaleString()}대</span>
            <span className="ml-2">(신규 배분 대수, 같은 너비 5구간)</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <span>낮음</span>
            {COLORS.map((color) => (
              <span key={color} className="size-4 rounded-sm" style={{ backgroundColor: color }} />
            ))}
            <span>높음</span>
            <span className="ml-2">(범죄 건수 5분위)</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-foreground" />
          <span>경찰서 위치</span>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        구를 누르면 오른쪽에 그 구의 지표가 나와요. 범죄·검거는 2021년, CCTV·인구는 2025년 기준입니다.
      </p>
    </div>
  );
}
