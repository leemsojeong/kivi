"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Ship } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { API_URL } from "@/lib/api";

type Summary = {
  train_count: number;
  test_count: number;
  survived_count: number;
  survival_rate: number;
  algorithms: { name: string; accuracy: number }[];
};

type Counts = Omit<Summary, "algorithms">;

type Prediction = { survived: boolean; probability: number; model: string };

type FeatureInfo = {
  feature: string;
  korean_name: string;
  data_type: string;
  scale: string;
  missing_count: number;
  outlier_count: number | null;
};

type PreprocessResult = {
  row_count: number;
  columns: string[];
  rows: Record<string, number | string | null>[];
};

const METHOD_OPTIONS = [
  { value: null, label: "선택" },
  { value: "keep_as_is", label: "그대로 사용" },
  { value: "label_encoding", label: "라벨 인코딩" },
  { value: "one_hot_encoding", label: "원-핫 인코딩" },
  { value: "binning", label: "구간화" },
  { value: "standardization", label: "표준화" },
  { value: "drop_missing_rows", label: "결측 행 제거" },
  { value: "mark_missing_value", label: "결측을 별도 값으로 표시" },
  { value: "drop_feature", label: "피처 제거" },
];

const percent = (value: number) => `${(value * 100).toFixed(1)}%`;

const SEX_OPTIONS = [
  { value: "female", label: "여성" },
  { value: "male", label: "남성" },
];

const PCLASS_OPTIONS = [
  { value: "1", label: "1등석" },
  { value: "2", label: "2등석" },
  { value: "3", label: "3등석" },
];

export function Titanic() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [summaryError, setSummaryError] = useState("");
  const [counts, setCounts] = useState<Counts | null>(null);
  const [sex, setSex] = useState("female");
  const [age, setAge] = useState("25");
  const [pclass, setPclass] = useState("1");
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [predictError, setPredictError] = useState("");
  const [predicting, setPredicting] = useState(false);
  const [features, setFeatures] = useState<FeatureInfo[]>([]);
  const [featureError, setFeatureError] = useState("");
  const [usedFeatures, setUsedFeatures] = useState<Record<string, boolean>>({});
  const [methods, setMethods] = useState<Record<string, string | null>>({});
  const [preprocessResult, setPreprocessResult] = useState<PreprocessResult | null>(null);
  const [preprocessError, setPreprocessError] = useState("");
  const [preprocessing, setPreprocessing] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/titanic/features`)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(setFeatures)
      .catch(() => setFeatureError("백엔드에서 피처 정보를 불러오지 못했습니다."));
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/titanic/summary`)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(setSummary)
      .catch(() => setSummaryError("백엔드에서 타이타닉 데이터를 불러오지 못했습니다."));
    fetch(`${API_URL}/titanic`)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => {
        const valid = ["train_count", "test_count", "survived_count", "survival_rate"].every(
          (key) => typeof data?.[key] === "number"
        );
        if (!valid) throw new Error();
        setCounts(data);
      })
      .catch(() => setSummaryError("백엔드에서 타이타닉 데이터를 불러오지 못했습니다."));
  }, []);

  async function predict(event: FormEvent) {
    event.preventDefault();
    setPredicting(true);
    setPredictError("");
    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sex, age: Number(age), pclass: Number(pclass) }),
      });
      if (!response.ok) throw new Error();
      setPrediction(await response.json());
    } catch {
      setPrediction(null);
      setPredictError("예측에 실패했습니다. 입력값과 백엔드 연결을 확인하세요.");
    } finally {
      setPredicting(false);
    }
  }

  async function applyPreprocess() {
    const checked = features.filter(({ feature }) => usedFeatures[feature]);
    if (checked.length === 0) {
      setPreprocessResult(null);
      setPreprocessError("사용할 피처를 하나 이상 체크하세요.");
      return;
    }
    const missingMethod = checked.filter(({ feature }) => !methods[feature]);
    if (missingMethod.length > 0) {
      setPreprocessResult(null);
      setPreprocessError(
        `처리 방법을 선택하세요: ${missingMethod.map(({ korean_name }) => korean_name).join(", ")}`
      );
      return;
    }

    setPreprocessing(true);
    setPreprocessError("");
    try {
      const response = await fetch(`${API_URL}/titanic/preprocess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selections: checked.map(({ feature }) => ({ feature, method: methods[feature] })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(typeof data?.detail === "string" ? data.detail : "전처리 적용에 실패했습니다.");
      }
      setPreprocessResult(data);
    } catch (error) {
      setPreprocessResult(null);
      setPreprocessError(error instanceof Error && error.message ? error.message : "전처리 적용에 실패했습니다.");
    } finally {
      setPreprocessing(false);
    }
  }

  const stats = [
    { step: "1. 데이터 탐색", label: "학습 데이터", value: counts && `${counts.train_count}명`, href: "/titanic/train" },
    { step: "2. 전처리", label: "테스트 데이터", value: counts && `${counts.test_count}명`, href: "/titanic/test" },
    { step: "3. 모델 학습", label: "학습 데이터 생존자", value: counts && `${counts.survived_count}명`, href: "/titanic/survived" },
    { step: "4. 생존 예측", label: "학습 데이터 생존율", value: counts && percent(counts.survival_rate), href: null },
  ];

  return (
    <main className="mt-4 flex flex-col gap-5 pb-6">
      <section
        aria-label="타이타닉 히어로"
        className="h-56 w-full rounded-2xl border border-border md:h-80"
        style={{
          background:
            "linear-gradient(180deg, #0b1526 0%, #13284a 55%, #0a1a2e 56%, #04101c 100%)",
        }}
      />

      <section className="rounded-2xl border border-border bg-card p-4 text-card-foreground md:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <Ship className="size-6" strokeWidth={1.75} />
            <div>
              <h1 className="text-xl font-semibold">타이타닉 생존자 예측</h1>
              <p className="text-xs text-muted-foreground">Titanic - Machine Learning Project</p>
            </div>
          </div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs whitespace-nowrap">실습 프로젝트 01</span>
        </div>

        {summaryError && <p className="mt-4 text-sm text-destructive">{summaryError}</p>}

        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map(({ step, label, value, href }) => (
            <div key={step} className="flex flex-col gap-2">
              <span className="text-xs text-muted-foreground">{step}</span>
              <div className="rounded-xl border border-border bg-background/40 p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-semibold">
                  {href && value ? (
                    <Link href={href} className="underline underline-offset-4 hover:text-emerald-300">
                      {value}
                    </Link>
                  ) : (
                    value ?? "—"
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>

        <section aria-label="피처 엔지니어링" className="mt-4 rounded-xl border border-border bg-background/40 p-4">
          <h2 className="font-semibold">피처 엔지니어링</h2>
          <p className="text-xs text-muted-foreground">
            학습 데이터 기준 · 이상치는 IQR 1.5배 기준 (명목 척도·문자형은 계산하지 않음)
          </p>
          {featureError && <p className="mt-3 text-sm text-destructive">{featureError}</p>}
          <Table className="mt-3">
            <TableHeader>
              <TableRow>
                <TableHead>사용</TableHead>
                <TableHead>피처</TableHead>
                <TableHead>데이터 타입</TableHead>
                <TableHead>척도</TableHead>
                <TableHead className="text-right">결측치</TableHead>
                <TableHead className="text-right">이상치</TableHead>
                <TableHead>처리 방법</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {features.map(({ feature, korean_name, data_type, scale, missing_count, outlier_count }) => (
                <TableRow key={feature}>
                  <TableCell>
                    <Checkbox
                      aria-label={`${korean_name} 사용`}
                      checked={usedFeatures[feature] ?? false}
                      onCheckedChange={(checked) =>
                        setUsedFeatures((previous) => ({ ...previous, [feature]: checked }))
                      }
                    />
                  </TableCell>
                  <TableCell>
                    {korean_name} <span className="text-muted-foreground">({feature})</span>
                  </TableCell>
                  <TableCell>{data_type}</TableCell>
                  <TableCell>{scale}</TableCell>
                  <TableCell className="text-right">{missing_count}</TableCell>
                  <TableCell className="text-right">{outlier_count ?? "—"}</TableCell>
                  <TableCell>
                    <Select
                      items={METHOD_OPTIONS}
                      value={methods[feature] ?? null}
                      onValueChange={(value) => setMethods((previous) => ({ ...previous, [feature]: value }))}
                    >
                      <SelectTrigger aria-label={`${korean_name} 처리 방법`} className="w-44">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {METHOD_OPTIONS.map(({ value, label }) => (
                          <SelectItem key={label} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-4 flex items-center gap-3">
            <Button
              type="button"
              onClick={applyPreprocess}
              disabled={preprocessing || features.length === 0}
              className="h-10 rounded-lg bg-emerald-300 text-emerald-950 hover:bg-emerald-200"
            >
              {preprocessing ? "적용 중..." : "전처리 적용"}
            </Button>
            {preprocessError && <p className="text-sm text-destructive">{preprocessError}</p>}
          </div>

          {preprocessResult && (
            <div aria-live="polite" className="mt-4">
              <p className="text-xs text-muted-foreground">
                전처리 결과 미리보기 (저장되지 않음) · {preprocessResult.row_count}행 ·{" "}
                {preprocessResult.columns.length}열 · 앞 {preprocessResult.rows.length}행 표시
              </p>
              <Table className="mt-2">
                <TableHeader>
                  <TableRow>
                    {preprocessResult.columns.map((column) => (
                      <TableHead key={column}>{column}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preprocessResult.rows.map((row, index) => (
                    <TableRow key={index}>
                      {preprocessResult.columns.map((column) => (
                        <TableCell key={column}>{row[column] ?? "—"}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>

        <section aria-label="모델 학습" className="mt-4 rounded-xl border border-border bg-background/40 p-4">
          <h2 className="text-lg font-semibold">04 모델 학습</h2>
          <h3 className="mt-4 font-semibold">알고리즘 성능 비교</h3>
          <p className="text-xs text-muted-foreground">정확도 · 5-fold 교차검증</p>
          <ul className="mt-4 flex flex-col gap-4">
            {(summary?.algorithms ?? []).map(({ name, accuracy }) => (
              <li key={name}>
                <div className="flex justify-between text-xs">
                  <span>{name}</span>
                  <span>{Math.round(accuracy * 100)}%</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-foreground" style={{ width: percent(accuracy) }} />
                </div>
              </li>
            ))}
          </ul>

          <Table className="mt-6">
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">순위</TableHead>
                <TableHead>알고리즘</TableHead>
                <TableHead>정확도</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(summary?.algorithms ?? []).map(({ name, accuracy }, index) => (
                <TableRow key={name}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell className="font-mono">{name}</TableCell>
                  <TableCell className="font-mono">
                    {accuracy.toFixed(4)} ({percent(accuracy)})
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        <section aria-label="생존 예측" className="mt-4 rounded-xl border border-border bg-background/40 p-4">
          <h2 className="text-lg font-semibold">05 생존 예측</h2>
          <form
            aria-label="나의 생존 가능성 예측"
            onSubmit={predict}
            className="mt-4 flex flex-col gap-3"
          >
            <div>
              <h3 className="font-semibold">나의 생존 가능성 예측</h3>
              <p className="text-xs text-muted-foreground">내가 타이타닉에 탑승했다면?</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-normal">성별</Label>
              <Select items={SEX_OPTIONS} value={sex} onValueChange={(value) => value && setSex(value)}>
                <SelectTrigger aria-label="성별" className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEX_OPTIONS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="age" className="text-xs font-normal">
                나이
              </Label>
              <Input
                id="age"
                type="number"
                min={0}
                max={100}
                required
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="h-10"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-normal">객실 등급</Label>
              <Select items={PCLASS_OPTIONS} value={pclass} onValueChange={(value) => value && setPclass(value)}>
                <SelectTrigger aria-label="객실 등급" className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PCLASS_OPTIONS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              type="submit"
              disabled={predicting}
              className="h-10 rounded-lg bg-foreground text-background hover:bg-foreground/90"
            >
              {predicting ? "예측 중..." : "생존 예측하기"}
            </Button>
            <div className="rounded-xl border border-border p-4 text-center" aria-live="polite">
              {predictError ? (
                <p className="text-sm text-destructive">{predictError}</p>
              ) : prediction ? (
                <>
                  <p className="text-xs text-muted-foreground">예측 결과 ({prediction.model})</p>
                  <p className="text-2xl font-bold">
                    {prediction.survived ? "생존" : "사망"}
                  </p>
                  <p className="text-xs text-muted-foreground">생존 확률 {percent(prediction.probability)}</p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">정보를 입력하고 예측 버튼을 누르세요.</p>
              )}
            </div>
          </form>
        </section>
      </section>
    </main>
  );
}
