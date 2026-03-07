"use client";

import { useState } from "react";
import { CategorySettings } from "./CategorySettings";
import { HoldingCatalogSettings } from "./HoldingCatalogSettings";
import { cn } from "@/lib/utils/cn";
import type { CategoryRow } from "@/lib/data/categories";
import type { BrokerWithProducts } from "@/lib/data/holding-catalog";

interface Props {
  categories: CategoryRow[];
  brokers: BrokerWithProducts[];
}

const TABS = [
  { id: "categories", label: "Categorías" },
  { id: "holdings", label: "Tenencias" },
] as const;

type TabId = typeof TABS[number]["id"];

export function SettingsTabs({ categories, brokers }: Props) {
  const [active, setActive] = useState<TabId>("categories");

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-lg border bg-muted/30 p-1 w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={cn(
              "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
              active === t.id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {active === "categories" && <CategorySettings categories={categories} />}
      {active === "holdings" && <HoldingCatalogSettings brokers={brokers} />}
    </div>
  );
}
