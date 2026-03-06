"use client";

import { useTransition, useState } from "react";
import { Repeat2, Trash2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteRecurring, applyRecurringForMonth } from "@/app/actions/recurring";
import type { RecurringTransaction } from "@/lib/data/recurring";

const DAY_RULE_LABEL: Record<string, string> = {
  LAST: "último día",
  SECOND_TO_LAST: "anteúltimo día",
};

function dayRuleLabel(rule: string): string {
  return DAY_RULE_LABEL[rule] ?? `día ${rule}`;
}

const CURRENCY_SYMBOL: Record<string, string> = { ARS: "$", USD: "U$S" };

interface Props {
  recurrings: RecurringTransaction[];
}

export function RecurringList({ recurrings }: Props) {
  const [isPending, startTransition] = useTransition();
  const [applyResult, setApplyResult] = useState<string | null>(null);

  function handleDelete(id: string) {
    startTransition(() => {
      deleteRecurring(id);
    });
  }

  function handleApply() {
    const now = new Date();
    startTransition(async () => {
      const result = await applyRecurringForMonth(now.getFullYear(), now.getMonth());
      if (result.error) {
        setApplyResult(`Error: ${result.error}`);
      } else {
        setApplyResult(
          result.created === 0
            ? "No hay recurrentes pendientes para este mes."
            : `${result.created} transacción${result.created !== 1 ? "es" : ""} pre-cargada${result.created !== 1 ? "s" : ""}.`
        );
      }
      setTimeout(() => setApplyResult(null), 4000);
    });
  }

  if (recurrings.length === 0) {
    return (
      <p className="text-center text-sm text-muted-foreground py-4">
        Sin transacciones recurrentes configuradas.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {recurrings.length} recurrente{recurrings.length !== 1 ? "s" : ""} activa{recurrings.length !== 1 ? "s" : ""}
        </p>
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
          onClick={handleApply}
          disabled={isPending}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isPending ? "animate-spin" : ""}`} />
          Pre-cargar este mes
        </Button>
      </div>

      {applyResult && (
        <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          {applyResult}
        </p>
      )}

      <ul className="divide-y">
        {recurrings.map((rec) => {
          const symbol = CURRENCY_SYMBOL[rec.currency] ?? rec.currency;
          const amount = Number(rec.amount);
          const isIncome = rec.type === "INCOME";

          return (
            <li key={rec.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                <Repeat2 className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{rec.category}</p>
                <p className="text-xs text-muted-foreground">
                  Se repite el {dayRuleLabel(rec.dayRule)} de cada mes
                  {rec.description ? ` · ${rec.description}` : ""}
                </p>
              </div>
              <div className="text-right">
                <p className={`text-sm font-semibold ${isIncome ? "text-green-600" : "text-red-500"}`}>
                  {isIncome ? "+" : "-"}
                  {symbol}{" "}
                  {amount.toLocaleString("es-AR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
                <p className="text-xs text-muted-foreground">{rec.currency}</p>
              </div>
              <button
                onClick={() => handleDelete(rec.id)}
                disabled={isPending}
                className="text-muted-foreground hover:text-red-500 transition-colors ml-1"
                aria-label="Eliminar"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
