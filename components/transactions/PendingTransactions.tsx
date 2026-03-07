"use client";

import { useState, useTransition } from "react";
import { Clock, Check, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { confirmTransaction, discardPendingTransaction } from "@/app/actions/recurring";
import { CATEGORY_NORMALIZE } from "@/lib/constants/categories";

const CURRENCY_SYMBOL: Record<string, string> = { ARS: "$", USD: "U$S" };

type PendingTx = {
  id: string;
  amount: unknown;
  currency: string;
  category: string;
  description: string | null;
  date: Date;
  type: "INCOME" | "EXPENSE";
};

interface Props {
  transactions: PendingTx[];
}

function getLabel(raw: string): string {
  return CATEGORY_NORMALIZE[raw] ?? raw;
}

function stripRecurringTag(desc: string | null): string {
  if (!desc) return "";
  return desc.replace(/^\[recurrente:[^\]]+\]\s?/, "");
}

function PendingRow({ tx }: { tx: PendingTx }) {
  const [editAmount, setEditAmount] = useState(Number(tx.amount));
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  const symbol = CURRENCY_SYMBOL[tx.currency] ?? tx.currency;
  const isIncome = tx.type === "INCOME";
  const date = new Date(tx.date).toLocaleDateString("es-AR", { day: "2-digit", month: "short" });
  const userDesc = stripRecurringTag(tx.description);

  function handleConfirm() {
    startTransition(async () => {
      await confirmTransaction(tx.id, editing ? editAmount : undefined);
    });
  }

  function handleDiscard() {
    if (!confirm("¿Descartar esta recurrente?")) return;
    startTransition(async () => {
      await discardPendingTransaction(tx.id);
    });
  }

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/40">
        <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{getLabel(tx.category)}</p>
        {userDesc && <p className="text-xs text-muted-foreground truncate">{userDesc}</p>}
        <p className="text-xs text-muted-foreground">{date}</p>
      </div>

      {/* Amount — editable */}
      <div className="flex items-center gap-1 shrink-0">
        {editing ? (
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">{symbol}</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={editAmount}
              onChange={(e) => setEditAmount(parseFloat(e.target.value) || 0)}
              className="w-24 h-7 rounded border border-input bg-background px-2 text-sm tabular-nums focus:outline-none focus:ring-1 focus:ring-ring"
              autoFocus
            />
          </div>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="text-right group"
            title="Click para editar monto"
          >
            <p className={`text-sm font-semibold tabular-nums ${isIncome ? "text-green-600" : "text-red-500"}`}>
              {isIncome ? "+" : "-"}{symbol}{" "}
              {Number(tx.amount).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">editar</p>
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1">
        {editing && (
          <button
            onClick={() => setEditing(false)}
            className="rounded p-1 text-muted-foreground hover:text-foreground transition-colors"
            title="Cancelar edición"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          onClick={handleConfirm}
          disabled={pending}
          className="flex items-center gap-1 rounded-md bg-green-100 px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-200 transition-colors disabled:opacity-50 dark:bg-green-950/40 dark:text-green-400 dark:hover:bg-green-950/60"
          title="Confirmar"
        >
          <Check className="h-3.5 w-3.5" />
          {editing ? "Guardar" : "Confirmar"}
        </button>
        <button
          onClick={handleDiscard}
          disabled={pending}
          className="rounded p-1 text-muted-foreground hover:text-red-500 transition-colors disabled:opacity-50"
          title="Descartar"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function PendingTransactions({ transactions }: Props) {
  const [open, setOpen] = useState(true);

  if (transactions.length === 0) return null;

  return (
    <div className="rounded-lg border border-amber-300 overflow-hidden dark:border-amber-800">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-800 hover:bg-amber-100 transition-colors dark:bg-amber-950/30 dark:text-amber-400 dark:hover:bg-amber-950/50"
      >
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4" />
          <span>
            {transactions.length} recurrente{transactions.length !== 1 ? "s" : ""} por confirmar
          </span>
        </div>
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      {open && (
        <div className="divide-y bg-amber-50/30 dark:bg-amber-950/10">
          {transactions.map((tx) => (
            <PendingRow key={tx.id} tx={tx} />
          ))}
        </div>
      )}
    </div>
  );
}
