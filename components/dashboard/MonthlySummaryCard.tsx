"use client";

import { useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

interface Summary {
  income: number;
  expense: number;
}

interface Props {
  current: Summary;
  rolling30: Summary;
}

export function MonthlySummaryCard({ current, rolling30 }: Props) {
  const [mode, setMode] = useState<"month" | "rolling">("month");
  const data = mode === "month" ? current : rolling30;
  const balance = data.income - data.expense;

  const fmt = (n: number) =>
    `$ ${n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium text-muted-foreground">
            Ingresos y egresos
          </CardTitle>
          <div className="flex rounded-md border text-xs overflow-hidden">
            <button
              onClick={() => setMode("month")}
              className={cn(
                "px-2 py-1 transition-colors",
                mode === "month"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              )}
            >
              Mes
            </button>
            <button
              onClick={() => setMode("rolling")}
              className={cn(
                "px-2 py-1 transition-colors border-l",
                mode === "rolling"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              )}
            >
              30 días
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4 text-green-500" />
            Ingresos
          </div>
          <span className="font-semibold text-green-600">{fmt(data.income)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingDown className="h-4 w-4 text-red-400" />
            Egresos
          </div>
          <span className="font-semibold text-red-500">{fmt(data.expense)}</span>
        </div>
        <div className="border-t pt-2 flex items-center justify-between">
          <span className="text-sm font-medium">Balance</span>
          <span className={`font-bold ${balance >= 0 ? "text-green-600" : "text-red-500"}`}>
            {fmt(balance)}
          </span>
        </div>
        {mode === "rolling" && data.income > 0 && (
          <p className="text-xs text-muted-foreground">
            Egresado: {((data.expense / data.income) * 100).toFixed(0)}% del ingreso
          </p>
        )}
      </CardContent>
    </Card>
  );
}
