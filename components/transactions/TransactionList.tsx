"use client";

import { useState, useMemo } from "react";
import { ArrowDownCircle, ArrowUpCircle, Search, X } from "lucide-react";
import { EditTransactionButton } from "./EditTransactionButton";
import { DeleteTransactionButton } from "./DeleteTransactionButton";
import { CATEGORY_NORMALIZE } from "@/lib/constants/categories";
import type { ExchangeRates } from "@/lib/data/exchange-rates";
import type { FormCategories } from "@/lib/data/categories";
import { cn } from "@/lib/utils/cn";

const CURRENCY_SYMBOL: Record<string, string> = { ARS: "$", USD: "U$S" };

function getCategoryLabel(raw: string, categories?: FormCategories): string {
  const normalized = CATEGORY_NORMALIZE[raw] ?? raw;
  if (categories) {
    const all = [...categories.expense, ...categories.income].flatMap((g) => g.items);
    const found = all.find((c) => c.value === normalized);
    if (found) return found.label;
  }
  return normalized;
}

type Transaction = {
  id: string;
  amount: unknown;
  currency: string;
  category: string;
  description: string | null;
  date: Date;
  type: "INCOME" | "EXPENSE";
};

interface Props {
  transactions: Transaction[];
  rates: ExchangeRates;
  categories?: FormCategories;
}

const SELECT_CLASS =
  "h-8 rounded-md border border-input bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-ring";

export function TransactionList({ transactions, rates, categories }: Props) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"" | "INCOME" | "EXPENSE">("");
  const [currencyFilter, setCurrencyFilter] = useState<"" | "ARS" | "USD">("");
  const [monthFilter, setMonthFilter] = useState("");

  // Unique months derived from transactions (YYYY-MM, desc)
  const months = useMemo(() => {
    const set = new Set<string>();
    for (const tx of transactions) {
      set.add(new Date(tx.date).toISOString().slice(0, 7));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter && tx.type !== typeFilter) return false;
      if (currencyFilter && tx.currency !== currencyFilter) return false;
      if (monthFilter && !new Date(tx.date).toISOString().startsWith(monthFilter)) return false;
      if (q) {
        const label = getCategoryLabel(tx.category, categories).toLowerCase();
        const desc = (tx.description ?? "").toLowerCase();
        if (!label.includes(q) && !desc.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, search, typeFilter, currencyFilter, monthFilter, categories]);

  const totalExpense = filtered
    .filter((t) => t.type === "EXPENSE")
    .reduce((s, t) => s + Number(t.amount), 0);
  const totalIncome = filtered
    .filter((t) => t.type === "INCOME")
    .reduce((s, t) => s + Number(t.amount), 0);

  const hasFilters = search || typeFilter || currencyFilter || monthFilter;

  function clearFilters() {
    setSearch("");
    setTypeFilter("");
    setCurrencyFilter("");
    setMonthFilter("");
  }

  return (
    <div className="space-y-3">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative flex-1 min-w-[140px]">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 w-full rounded-md border border-input bg-background pl-7 pr-3 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        {/* Type */}
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as "" | "INCOME" | "EXPENSE")}
          className={SELECT_CLASS}
        >
          <option value="">Tipo</option>
          <option value="INCOME">Ingreso</option>
          <option value="EXPENSE">Egreso</option>
        </select>

        {/* Currency */}
        <select
          value={currencyFilter}
          onChange={(e) => setCurrencyFilter(e.target.value as "" | "ARS" | "USD")}
          className={SELECT_CLASS}
        >
          <option value="">Moneda</option>
          <option value="ARS">ARS</option>
          <option value="USD">USD</option>
        </select>

        {/* Month */}
        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          className={SELECT_CLASS}
        >
          <option value="">Mes</option>
          {months.map((m) => {
            const [year, month] = m.split("-");
            const label = new Date(Number(year), Number(month) - 1).toLocaleDateString("es-AR", {
              month: "short",
              year: "2-digit",
            });
            return (
              <option key={m} value={m}>
                {label}
              </option>
            );
          })}
        </select>

        {hasFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 rounded-md border border-input px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="h-3 w-3" />
            Limpiar
          </button>
        )}
      </div>

      {/* Filtered summary */}
      {hasFilters && filtered.length > 0 && (
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{filtered.length} movimiento{filtered.length !== 1 ? "s" : ""}</span>
          {totalIncome > 0 && (
            <span className="text-green-600 font-medium">
              +$ {totalIncome.toLocaleString("es-AR", { maximumFractionDigits: 0 })}
            </span>
          )}
          {totalExpense > 0 && (
            <span className="text-red-500 font-medium">
              -$ {totalExpense.toLocaleString("es-AR", { maximumFractionDigits: 0 })}
            </span>
          )}
        </div>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {hasFilters ? "Sin resultados para los filtros aplicados." : "Sin transacciones."}
        </p>
      ) : (
        <ul className="divide-y">
          {filtered.map((tx) => {
            const symbol = CURRENCY_SYMBOL[tx.currency] ?? tx.currency;
            const amount = Number(tx.amount);
            const isIncome = tx.type === "INCOME";
            const date = new Date(tx.date).toLocaleDateString("es-AR", {
              day: "2-digit",
              month: "short",
            });
            const conversion =
              tx.currency === "ARS"
                ? `≈ U$S ${(amount / rates.oficial).toLocaleString("es-AR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`
                : `≈ $ ${(amount * rates.oficial).toLocaleString("es-AR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`;

            return (
              <li
                key={tx.id}
                className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                    isIncome
                      ? "bg-green-100 dark:bg-green-950/40"
                      : "bg-red-100 dark:bg-red-950/40"
                  )}
                >
                  {isIncome ? (
                    <ArrowUpCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <ArrowDownCircle className="h-4 w-4 text-red-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{getCategoryLabel(tx.category, categories)}</p>
                  {tx.description && (
                    <p className="truncate text-xs text-muted-foreground">{tx.description}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className={cn("text-sm font-semibold", isIncome ? "text-green-600" : "text-red-500")}>
                    {isIncome ? "+" : "-"}
                    {symbol}{" "}
                    {amount.toLocaleString("es-AR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                  <p className="text-xs text-muted-foreground">{conversion}</p>
                  <p className="text-xs text-muted-foreground">{date}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <EditTransactionButton
                    id={tx.id}
                    categories={categories}
                    defaultValues={{
                      type: tx.type,
                      amount: Number(tx.amount),
                      currency: tx.currency as "ARS" | "USD",
                      category: tx.category,
                      description: tx.description ?? undefined,
                      date: new Date(tx.date).toISOString().split("T")[0],
                    }}
                  />
                  <DeleteTransactionButton id={tx.id} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
