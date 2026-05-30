"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Tabs({ tabs }: { tabs: { value: string; label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = React.useState(tabs[0]?.value);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 border-b">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setActive(tab.value)}
            className={cn("focus-ring -mb-px rounded-t-md px-3 py-2 text-sm font-medium", active === tab.value ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground")}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.find((tab) => tab.value === active)?.content}
    </div>
  );
}
