"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";
import { BarChart2, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function DashboardFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const from = searchParams.get("from") ?? defaultFrom();
  const to = searchParams.get("to") ?? defaultTo();
  const chart = searchParams.get("chart") ?? "bar";

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(key, value);
      // preserve other params
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="date"
        value={from}
        max={to}
        onChange={(e) => update("from", e.target.value)}
        className="h-8 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
      />
      <span className="text-xs text-muted-foreground">—</span>
      <input
        type="date"
        value={to}
        min={from}
        onChange={(e) => update("to", e.target.value)}
        className="h-8 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
      />

      <div className="ml-auto flex rounded-md border border-input overflow-hidden">
        <button
          onClick={() => update("chart", "bar")}
          className={cn(
            "flex items-center gap-1 px-2.5 py-1.5 text-xs transition-colors",
            chart === "bar"
              ? "bg-primary text-primary-foreground"
              : "bg-background text-muted-foreground hover:bg-accent"
          )}
        >
          <BarChart2 className="h-3.5 w-3.5" />
          Barras
        </button>
        <button
          onClick={() => update("chart", "line")}
          className={cn(
            "flex items-center gap-1 px-2.5 py-1.5 text-xs transition-colors border-l border-input",
            chart === "line"
              ? "bg-primary text-primary-foreground"
              : "bg-background text-muted-foreground hover:bg-accent"
          )}
        >
          <TrendingUp className="h-3.5 w-3.5" />
          Líneas
        </button>
      </div>
    </div>
  );
}

function defaultFrom() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 1);
  return d.toISOString().split("T")[0];
}

function defaultTo() {
  return new Date().toISOString().split("T")[0];
}
