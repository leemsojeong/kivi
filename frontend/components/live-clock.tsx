"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}

function getTime() {
  return new Date().toLocaleTimeString("ko-KR", { hour12: false });
}

export function LiveClock() {
  const time = useSyncExternalStore(subscribe, getTime, () => "--:--:--");
  return <span className="font-mono tabular-nums">{time}</span>;
}
