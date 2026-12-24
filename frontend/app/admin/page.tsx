import Link from "next/link";
import { Building2 } from "lucide-react";
import { HqOffice } from "@/components/hq-office";
import { buttonVariants } from "@/components/ui/button";
import { TEAM_BUILDING_PATH } from "@/lib/api";

export default function AdminPage() {
  return (
    // 넓은 화면에서는 본문 폭(1072px)보다 넓혀서 양옆 여백을 원래의 1/3만 남긴다.
    // 왼쪽 리모컨과 겹치지 않도록 여백은 한쪽에 적어도 96px을 둔다.
    <main className="mt-4 flex flex-col gap-4 pb-6 xl:relative xl:left-1/2 xl:w-[max(100%,min((200vw+1072px)/3,100vw-192px))] xl:-translate-x-1/2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">관리자 페이지</h1>
        <Link href={TEAM_BUILDING_PATH} className={buttonVariants({ size: "lg" })}>
          <Building2 />
          작업빌딩으로 이동
        </Link>
      </div>

      <HqOffice />
    </main>
  );
}
