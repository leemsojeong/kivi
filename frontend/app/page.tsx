import { ProjectCards } from "@/components/project-cards";
import { SearchBox } from "@/components/search-box";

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
        <ProjectCards />
      </main>
    </>
  );
}
