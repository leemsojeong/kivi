import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AddressBook } from "@/components/address-book";

export default function AddressBookPage() {
  return (
    <main className="mt-4 flex flex-col gap-4 pb-6">
      <Link
        href="/admin/mail"
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        메일 관리
      </Link>

      <AddressBook />
    </main>
  );
}
