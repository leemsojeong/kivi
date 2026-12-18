"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { API_URL } from "@/lib/api";

export type ChartGroup = "correlation" | "heatmap";

type ChartInfo = {
  chart_name: string;
  group: ChartGroup;
  title: string;
  description: string;
};

export function AnalysisCharts({ group }: { group: ChartGroup }) {
  const [charts, setCharts] = useState<ChartInfo[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/cctv/charts`)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data: unknown) => {
        if (!Array.isArray(data)) throw new Error();
        setCharts(data as ChartInfo[]);
      })
      .catch(() => setError("백엔드에서 분석 그래프 정보를 불러오지 못했습니다."));
  }, []);

  if (error) return <p className="text-sm text-destructive">{error}</p>;

  const groupCharts = charts.filter((chart) => chart.group === group);
  if (groupCharts.length === 0) return <p className="text-sm text-muted-foreground">불러오는 중...</p>;

  const current = groupCharts.find((chart) => chart.chart_name === selected) ?? groupCharts[0];
  const imageUrl = `${API_URL}/cctv/charts/${current.chart_name}/image`;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {groupCharts.map((chart) => (
          <button
            key={chart.chart_name}
            type="button"
            onClick={() => setSelected(chart.chart_name)}
            className={`rounded-lg px-3 py-2 text-sm font-semibold ring-1 ${
              chart.chart_name === current.chart_name
                ? "bg-emerald-700 text-white ring-emerald-700"
                : "bg-card ring-foreground/15 hover:bg-muted"
            }`}
          >
            {chart.title}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
        <p className="text-sm">{current.description}</p>
        <a
          href={imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-auto block w-full max-w-3xl overflow-hidden rounded-xl bg-white p-3"
        >
          {/* 백엔드가 만든 PNG를 그대로 보여 준다(unoptimized: Next.js 이미지 변환을 거치지 않음). */}
          <Image src={imageUrl} alt={current.title} width={1200} height={800} unoptimized className="h-auto w-full" />
        </a>
        <p className="text-center text-xs text-muted-foreground">그래프를 선택하면 새 탭에서 확대할 수 있습니다.</p>
      </div>
    </div>
  );
}
