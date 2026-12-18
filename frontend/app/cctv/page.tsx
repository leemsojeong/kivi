"use client";

import { useEffect, useState } from "react";
import { Cctv, List, X } from "lucide-react";
import { AnalysisCharts } from "@/components/analysis-charts";
import { CrimeMap, type DistrictAnalysis } from "@/components/crime-map";
import { SimulationSettings, type DistrictAllocation } from "@/components/simulation-settings";
import { API_URL } from "@/lib/api";

type View = "map" | "correlation" | "heatmap";

const VIEW_TABS: { value: View; label: string }[] = [
  { value: "map", label: "자치구 지도" },
  { value: "correlation", label: "범죄 상관관계" },
  { value: "heatmap", label: "유형별 히트맵" },
];

const TOC_GROUPS = [
  {
    title: "데이터 준비",
    items: [
      { step: "01", label: "데이터 수집" },
      { step: "02", label: "데이터 탐색" },
      { step: "03", label: "Geocoding API 실습 (선택)" },
    ],
  },
  {
    title: "데이터 분석 및 설계",
    items: [
      { step: "04", label: "데이터 진단 및 전처리" },
      { step: "05", label: "자치구별 지표 비교" },
      { step: "06", label: "프로젝트 아키텍처" },
    ],
  },
  {
    title: "최적화 및 시각화",
    items: [
      { step: "07", label: "추천 디자인 패턴" },
      { step: "08", label: "Strategy 패턴에 추가할 최적화 알고리즘" },
      { step: "09", label: "Folium 지도 시각화" },
    ],
  },
];

function TableOfContents() {
  const [open, setOpen] = useState(true);
  const [activeStep, setActiveStep] = useState("01");

  return (
    <nav aria-label="목차" className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center gap-2 self-end rounded-xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background"
      >
        {open ? <X className="size-4" /> : <List className="size-4" />}
        {open ? "목차 닫기" : "목차 열기"}
      </button>
      {open && (
        <div className="grid gap-6 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 md:grid-cols-3">
          {TOC_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              <h2 className="mb-2 px-3 text-sm font-semibold">{group.title}</h2>
              {group.items.map(({ step, label }) => (
                <a
                  key={step}
                  href={`#step-${step}`}
                  onClick={() => setActiveStep(step)}
                  className={`flex gap-4 rounded-xl px-3 py-2.5 text-sm ${
                    activeStep === step
                      ? "bg-muted font-semibold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{step}</span>
                  <span>{label}</span>
                </a>
              ))}
            </div>
          ))}
        </div>
      )}
    </nav>
  );
}

export default function CctvPage() {
  const [districts, setDistricts] = useState<DistrictAnalysis[]>([]);
  const [error, setError] = useState("");
  const [view, setView] = useState<View>("map");
  const [allocations, setAllocations] = useState<DistrictAllocation[] | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/cctv/analysis`)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data: unknown) => {
        if (!Array.isArray(data)) throw new Error();
        setDistricts(data as DistrictAnalysis[]);
      })
      .catch(() => setError("백엔드에서 서울시 구별 데이터를 불러오지 못했습니다."));
  }, []);

  return (
    <main className="mt-8 flex flex-col gap-6 pb-6">
      <section className="flex flex-col gap-2">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Cctv className="size-4" strokeWidth={1.75} />
          <span>데이터 분석 · 실습 프로젝트</span>
        </p>
        <h1 className="text-2xl font-semibold md:text-3xl">
          내가 서울시장이라면 CCTV 1,000대를 어디에 배분할까?
        </h1>
        <p className="text-sm text-muted-foreground">
          서울시 자치구별 CCTV, 인구, 범죄 발생·검거 현황과 경찰서 위치를 함께 살펴보세요.
        </p>
      </section>

      <TableOfContents />

      <SimulationSettings onResult={setAllocations} />

      <section id="step-09" aria-label="서울 범죄 분석" className="flex scroll-mt-6 flex-col gap-4">
        <div role="tablist" className="flex gap-1 border-b border-border">
          {VIEW_TABS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={view === value}
              onClick={() => setView(value)}
              className={`-mb-px px-4 py-2.5 text-sm ${
                view === value
                  ? "rounded-t-lg border border-border border-b-background bg-background font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {view === "map" &&
          (error ? <p className="text-sm text-destructive">{error}</p> : <CrimeMap districts={districts} allocations={allocations} />)}
        {view === "correlation" && <AnalysisCharts key="correlation" group="correlation" />}
        {view === "heatmap" && <AnalysisCharts key="heatmap" group="heatmap" />}
      </section>
    </main>
  );
}
