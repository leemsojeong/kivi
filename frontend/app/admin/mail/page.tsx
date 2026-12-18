import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MailManager } from "@/components/mail-manager";

export default function AdminMailPage() {
  return (
    <main className="mt-4 flex flex-col gap-4 pb-6">
      <Link
        href="/admin"
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        멀티에이전트 사무실
      </Link>

      <MailManager />
    </main>
  );
}
