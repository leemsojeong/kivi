import { SearchBox } from "@/components/search-box";
import { Button } from "@/components/ui/button";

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
          aria-label="메인 배너 영역"
          className="relative h-48 w-full overflow-hidden border border-foreground/50 bg-background md:h-60"
        >
          <svg
            aria-hidden="true"
            className="absolute inset-0 size-full text-foreground/45"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
          >
            <line
              x1="0"
              y1="0"
              x2="100"
              y2="100"
              stroke="currentColor"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="100"
              y1="0"
              x2="0"
              y2="100"
              stroke="currentColor"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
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
