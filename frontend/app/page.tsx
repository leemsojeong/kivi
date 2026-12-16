import Link from "next/link";
import { ArrowRight, Ship } from "lucide-react";
import { SearchBox } from "@/components/search-box";
import { Button, buttonVariants } from "@/components/ui/button";

export default function HomePage() {
  return (
    <>
      <section aria-label="히어로" className="mt-8 flex flex-col items-center gap-3 py-10 text-center">
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">kivi</h1>
        <p className="text-base text-muted-foreground md:text-lg">
          데이터로 배우고, 질문으로 답을 찾는 나만의 학습 공간
        </p>
      </section>
      <div className="mx-auto mt-4 w-full max-w-lg">
        <SearchBox />
      </div>
      <main className="mt-6 flex flex-col gap-5">
        <section
          aria-label="타이타닉 프로젝트 배너"
          className="flex h-48 w-full flex-col justify-end gap-3 overflow-hidden rounded-2xl border border-border p-6 text-white md:h-60 md:p-8"
          style={{
            background:
              "linear-gradient(180deg, #0b1526 0%, #13284a 55%, #0a1a2e 56%, #04101c 100%)",
          }}
        >
          <div className="flex items-center gap-2 text-xs text-white/70">
            <Ship className="size-4" strokeWidth={1.75} />
            <span>실습 프로젝트 01</span>
          </div>
          <div>
            <h2 className="text-2xl font-semibold md:text-3xl">타이타닉 생존자 예측</h2>
            <p className="mt-1 text-sm text-white/70">
              데이터 탐색부터 전처리, 모델 학습까지 머신러닝 과정을 따라가 보세요.
            </p>
          </div>
          <Link
            href="/titanic"
            className={buttonVariants({
              className: "w-fit gap-1.5 bg-emerald-300 text-emerald-950 hover:bg-emerald-200",
            })}
          >
            프로젝트 보러 가기
            <ArrowRight />
          </Link>
        </section>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-[1.35fr_1fr]">
          <section
            aria-label="메인 콘텐츠 영역"
            className="min-h-80 border border-foreground/50 bg-background p-4 md:min-h-[520px]"
          >
            <div className="flex items-center gap-2">
              <h4 className="m-0">Quiz 01. 타이타닉호에 탄 승객은 총 몇 명인가요?</h4>

              <Button type="button" variant="outline" className="whitespace-nowrap">
                정답 확인
              </Button>
            </div>
          </section>

          <aside
            aria-label="항목 목록"
            className="min-h-80 border border-foreground/50 bg-background p-3 md:min-h-[520px]"
          >
            <ul className="space-y-1 text-sm text-foreground">
              <li>Item One</li>
              <li>Item Two</li>
              <li>Item Three</li>
            </ul>
          </aside>
        </div>
      </main>
    </>
  );
}
