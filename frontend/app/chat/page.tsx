"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Chat } from "@/components/chat";
import { useAppStore } from "@/lib/store";

export default function ChatPage() {
  const router = useRouter();
  const loggedIn = useAppStore((state) => state.loggedIn);

  useEffect(() => {
    if (!loggedIn) router.replace("/");
  }, [loggedIn, router]);

  if (!loggedIn) return null;

  return (
    <main className="mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col">
      <h1 className="my-4 text-2xl font-bold">내비서</h1>
      <Chat />
    </main>
  );
}
