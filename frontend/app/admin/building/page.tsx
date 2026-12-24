import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TeamBuilding } from "@/components/team-building";
import { OFFICE_PATH } from "@/lib/api";

export default function TeamBuildingPage() {
  return (
    <main className="mt-4 flex flex-col gap-4 pb-6">
      <Link
        href={OFFICE_PATH}
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        KIVI 본사
      </Link>

      <TeamBuilding />
    </main>
  );
}
