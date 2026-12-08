import { useEffect, useState, type FormEvent } from "react";
import { Ship } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const API = "http://127.0.0.1:8080";

type Summary = {
  train_count: number;
  test_count: number;
  survived_count: number;
  survival_rate: number;
  algorithms: { name: string; accuracy: number }[];
};

type Counts = Omit<Summary, "algorithms">;

type Prediction = { survived: boolean; probability: number; model: string };

const percent = (value: number) => `${(value * 100).toFixed(1)}%`;

const fieldClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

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

  useEffect(() => {
    fetch(`${API}/titanic/summary`)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(setSummary)
      .catch(() => setSummaryError("백엔드에서 타이타닉 데이터를 불러오지 못했습니다."));
    fetch(`${API}/titanic`)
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
      const response = await fetch(`${API}/titanic/predict`, {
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

  const stats = [
    { step: "1. 데이터 탐색", label: "학습 데이터", value: counts && `${counts.train_count}명` },
    { step: "2. 전처리", label: "테스트 데이터", value: counts && `${counts.test_count}명` },
    { step: "3. 모델 학습", label: "학습 데이터 생존자", value: counts && `${counts.survived_count}명` },
    { step: "4. 생존 예측", label: "학습 데이터 생존율", value: counts && percent(counts.survival_rate) },
  ];

  return (
    <main className="mt-4 flex flex-col gap-5 pb-6">
      <section
        aria-label="타이타닉 히어로"
        className="h-56 w-full rounded-2xl border border-border md:h-80"
        style={{
          background:
            "url(/titanic-hero.png) center / cover no-repeat, linear-gradient(180deg, #0b1526 0%, #13284a 55%, #0a1a2e 56%, #04101c 100%)",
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
          {stats.map(({ step, label, value }) => (
            <div key={step} className="flex flex-col gap-2">
              <span className="text-xs text-muted-foreground">{step}</span>
              <div className="rounded-xl border border-border bg-background/40 p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-semibold">{value ?? "—"}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <section aria-label="알고리즘 성능 비교" className="rounded-xl border border-border bg-background/40 p-4">
            <h2 className="font-semibold">알고리즘 성능 비교</h2>
            <p className="text-xs text-muted-foreground">5-fold 교차검증 정확도 · 성별, 나이, 객실 등급</p>
            <ul className="mt-4 flex flex-col gap-4">
              {(summary?.algorithms ?? []).map(({ name, accuracy }) => (
                <li key={name}>
                  <div className="flex justify-between text-xs">
                    <span>{name}</span>
                    <span>{percent(accuracy)}</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-muted">
                    <div className="h-full rounded-full bg-emerald-300" style={{ width: percent(accuracy) }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <form
            aria-label="나의 생존 가능성 예측"
            onSubmit={predict}
            className="flex flex-col gap-3 rounded-xl border border-border bg-background/40 p-4"
          >
            <div>
              <h2 className="font-semibold">나의 생존 가능성 예측</h2>
              <p className="text-xs text-muted-foreground">내가 타이타닉에 탑승했다면?</p>
            </div>
            <label className="flex flex-col gap-1.5 text-xs">
              성별
              <select value={sex} onChange={(e) => setSex(e.target.value)} className={fieldClass}>
                <option value="female">여성</option>
                <option value="male">남성</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              나이
              <Input
                type="number"
                min={0}
                max={100}
                required
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="h-10"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              객실 등급
              <select value={pclass} onChange={(e) => setPclass(e.target.value)} className={fieldClass}>
                <option value="1">1등석</option>
                <option value="2">2등석</option>
                <option value="3">3등석</option>
              </select>
            </label>
            <Button
              type="submit"
              disabled={predicting}
              className="h-10 rounded-lg bg-emerald-300 text-emerald-950 hover:bg-emerald-200"
            >
              {predicting ? "예측 중..." : "생존 예측하기"}
            </Button>
            <div className="rounded-xl border border-border p-4 text-center" aria-live="polite">
              {predictError ? (
                <p className="text-sm text-destructive">{predictError}</p>
              ) : prediction ? (
                <>
                  <p className="text-xs text-muted-foreground">예측 결과 ({prediction.model})</p>
                  <p className={`text-2xl font-bold ${prediction.survived ? "text-emerald-400" : "text-rose-400"}`}>
                    {prediction.survived ? "생존" : "사망"}
                  </p>
                  <p className="text-xs text-muted-foreground">생존 확률 {percent(prediction.probability)}</p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">정보를 입력하고 예측 버튼을 누르세요.</p>
              )}
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
