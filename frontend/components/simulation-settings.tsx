"use client";

import { useState } from "react";
import { RotateCcw, Send, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { API_URL } from "@/lib/api";

type AllocationStrategy =
  | "equal"
  | "proportional"
  | "weighted"
  | "greedy"
  | "integer_programming"
  | "genetic";

type SeoulSession = {
  allocation_year: number;
  new_cctv_target: number;
  district_min: number;
  district_max: number;
  strategy: AllocationStrategy;
};

export type DistrictAllocation = {
  district: string;
  allocated_count: number;
  expected_arrest_gain: number;
};

type AllocationResponse = SeoulSession & {
  current_arrest_rate: number;
  expected_arrest_rate: number;
  allocations: DistrictAllocation[];
};

const STRATEGY_OPTIONS: { value: AllocationStrategy; label: string }[] = [
  { value: "equal", label: "균등 배분" },
  { value: "proportional", label: "비례 배분" },
  { value: "weighted", label: "가중치 배분" },
  { value: "greedy", label: "탐욕 알고리즘" },
  { value: "integer_programming", label: "정수계획법" },
  { value: "genetic", label: "유전 알고리즘" },
];

const DEFAULT_SESSION: SeoulSession = {
  allocation_year: 2027,
  new_cctv_target: 200,
  district_min: 1,
  district_max: 110,
  strategy: "integer_programming",
};

const SLIDERS: { key: "new_cctv_target" | "district_min" | "district_max"; label: string; min: number; max: number }[] = [
  { key: "new_cctv_target", label: "신규 설치 목표(대)", min: 1, max: 1000 },
  { key: "district_min", label: "자치구별 최소(대)", min: 0, max: 10 },
  { key: "district_max", label: "자치구별 최대(대)", min: 1, max: 150 },
];

const strategyLabel = (value: AllocationStrategy) =>
  STRATEGY_OPTIONS.find((option) => option.value === value)?.label ?? value;

export function SimulationSettings({ onResult }: { onResult: (allocations: DistrictAllocation[] | null) => void }) {
  const [session, setSession] = useState<SeoulSession>(DEFAULT_SESSION);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<AllocationResponse | null>(null);

  // 결과를 화면에 보여 주고, 지도에도 구별 배분 결과를 넘긴다(결과가 없어지면 null).
  const showResult = (result: AllocationResponse | null) => {
    setSent(result);
    onResult(result ? result.allocations : null);
  };
  const [sendError, setSendError] = useState("");

  const update = <K extends keyof SeoulSession>(key: K, value: SeoulSession[K]) => {
    setSession((previous) => ({ ...previous, [key]: value }));
    showResult(null);
    setSendError("");
  };

  const reset = () => {
    setSession(DEFAULT_SESSION);
    showResult(null);
    setSendError("");
  };

  const send = () => {
    setSending(true);
    showResult(null);
    setSendError("");
    fetch(`${API_URL}/cctv/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(session),
    })
      .then(async (response) => {
        const data: unknown = await response.json();
        if (!response.ok) {
          const detail = (data as { detail?: unknown }).detail;
          throw new Error(typeof detail === "string" ? detail : "입력값을 다시 확인해 주세요.");
        }
        showResult(data as AllocationResponse);
      })
      .catch((error: unknown) =>
        setSendError(error instanceof Error && error.message ? error.message : "백엔드에 전송하지 못했습니다.")
      )
      .finally(() => setSending(false));
  };

  return (
    <section aria-label="시뮬레이션 설정" className="flex flex-col gap-5 rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <SlidersHorizontal className="size-4" />
          시뮬레이션 설정
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground">입력 예시</span>
        </h2>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={reset}>
            <RotateCcw />
            초기화
          </Button>
          <Button type="button" onClick={send} disabled={sending} className="bg-emerald-700 text-white hover:bg-emerald-800">
            <Send />
            {sending ? "전송 중..." : "전송"}
          </Button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-[110px_1fr_1fr_1fr_180px]">
        <div className="flex flex-col gap-2">
          <Label htmlFor="allocation-year">배분 연도</Label>
          <Input
            id="allocation-year"
            type="number"
            min={2026}
            max={2035}
            value={session.allocation_year}
            onChange={(event) => update("allocation_year", Number(event.target.value))}
          />
        </div>

        {SLIDERS.map(({ key, label, min, max }) => (
          <div key={key} className="flex flex-col gap-2">
            <div className="flex justify-between text-sm">
              <Label htmlFor={key}>{label}</Label>
              <span className="tabular-nums">{session[key].toLocaleString()}</span>
            </div>
            <input
              id={key}
              type="range"
              min={min}
              max={max}
              value={session[key]}
              onChange={(event) => update(key, Number(event.target.value))}
              className="w-full accent-emerald-700"
            />
            <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
              <span>{min}</span>
              <span>{max.toLocaleString()}</span>
            </div>
          </div>
        ))}

        <div className="flex flex-col gap-2">
          <Label>배분 전략</Label>
          <Select
            items={STRATEGY_OPTIONS}
            value={session.strategy}
            onValueChange={(value) => value && update("strategy", value)}
          >
            <SelectTrigger aria-label="배분 전략" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STRATEGY_OPTIONS.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {sendError && <p className="text-sm text-destructive">{sendError}</p>}
      {sent ? (
        <div aria-label="구별 배분 결과" className="flex flex-col gap-3">
          <p className="text-sm">
            <span className="font-semibold">{strategyLabel(sent.strategy)}</span> · {sent.allocation_year}년 신규{" "}
            {sent.new_cctv_target.toLocaleString()}대 (구별 {sent.district_min}~{sent.district_max}대) · 서울 전체
            검거율 {sent.current_arrest_rate.toFixed(2)}% →{" "}
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {sent.expected_arrest_rate.toFixed(2)}%
            </span>{" "}
            (예상)
          </p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
            {sent.allocations.map((item) => (
              <li
                key={item.district}
                className="flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-sm"
                title={`예상 추가 검거 ${item.expected_arrest_gain.toLocaleString()}건`}
              >
                <span>{item.district}</span>
                <span className="font-semibold tabular-nums">{item.allocated_count.toLocaleString()}대</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            가정: 신규 CCTV가 늘어난 비율만큼(체감 효과) 그 구의 미검거 범죄 일부가 검거로 바뀐다고 보고 계산했습니다. 아래
            자치구 지도에 배분 대수가 색으로 표시됩니다.
          </p>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">서울 25개 구 · [전송]을 누르면 구별 배분 결과가 여기와 아래 자치구 지도에 표시됩니다.</p>
      )}
    </section>
  );
}
