import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TeamOffice } from "@/components/team-office";
import { OFFICE_PATH } from "@/lib/api";

export default function TeamOfficePage() {
  return (
    <main className="mt-4 flex flex-col gap-4 pb-6">
      <Link
        href={OFFICE_PATH}
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        멀티에이전트 사무실
      </Link>

      <TeamOffice />
    </main>
  );
}
