"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function SearchBox() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="relative flex items-center">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
      />
      <Input
        type="search"
        aria-label="search"
        placeholder="search"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        className="h-11 rounded-xl border-foreground/50 bg-background pl-10 text-sm"
      />
    </div>
  );
}
