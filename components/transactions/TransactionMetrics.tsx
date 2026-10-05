"use client";

import { useMemo } from "react";
import { TrendingUp, TrendingDown, Wallet, Hash } from "lucide-react";

interface Tx {
  type: string;
  amount: unknown;
  currency: string;
  date: Date | string;
}

interface Props {
  transactions: Tx[];
}

export function TransactionMetrics({ transactions }: Props) {
  const { income, expense, balance, count, monthLabel } = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();

    const thisMonth = transactions.filter((tx) => {
      const d = new Date(tx.date);
      return d.getFullYear() === y && d.getMonth() === m && tx.currency === "ARS";
    });

    let income = 0;
    let expense = 0;
    for (const tx of thisMonth) {
      const amt = Number(tx.amount);
      if (tx.type === "INCOME") income += amt;
      else expense += amt;
    }

    const label = now.toLocaleDateString("es-AR", { month: "long", year: "numeric" });

    return { income, expense, balance: income - expense, count: thisMonth.length, monthLabel: label };
  }, [transactions]);

  const fmt = (n: number) =>
    `$ ${Math.round(Math.abs(n)).toLocaleString("es-AR")}`;

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <div className="rounded-lg bg-green-50 dark:bg-green-950/20 px-3 py-2.5 flex items-center gap-2.5">
        <TrendingUp className="h-4 w-4 shrink-0 text-green-500" />
        <div className="min-w-0">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide truncate">Ingresos</p>
          <p className="text-sm font-semibold text-green-600 truncate">{fmt(income)}</p>
        </div>
      </div>
      <div className="rounded-lg bg-red-50 dark:bg-red-950/20 px-3 py-2.5 flex items-center gap-2.5">
        <TrendingDown className="h-4 w-4 shrink-0 text-red-400" />
        <div className="min-w-0">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide truncate">Egresos</p>
          <p className="text-sm font-semibold text-red-500 truncate">{fmt(expense)}</p>
        </div>
      </div>
      <div className={`rounded-lg px-3 py-2.5 flex items-center gap-2.5 ${balance >= 0 ? "bg-emerald-50 dark:bg-emerald-950/20" : "bg-orange-50 dark:bg-orange-950/20"}`}>
        <Wallet className={`h-4 w-4 shrink-0 ${balance >= 0 ? "text-emerald-500" : "text-orange-500"}`} />
        <div className="min-w-0">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide truncate">Balance</p>
          <p className={`text-sm font-semibold truncate ${balance >= 0 ? "text-emerald-600" : "text-orange-500"}`}>
            {balance < 0 ? "-" : ""}{fmt(balance)}
          </p>
        </div>
      </div>
      <div className="rounded-lg bg-muted/50 px-3 py-2.5 flex items-center gap-2.5">
        <Hash className="h-4 w-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide truncate capitalize">{monthLabel}</p>
          <p className="text-sm font-semibold truncate">{count} movs.</p>
        </div>
      </div>
    </div>
  );
}
