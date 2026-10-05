"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, Clock, ChevronDown, ChevronUp, Trash2, Plus, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addRepayment, markLoanPaid, deleteLoan, updateLoan } from "@/app/actions/loans";
import { cn } from "@/lib/utils/cn";
import type { LoanWithRepayments } from "@/lib/data/loans";

interface Props {
  loans: LoanWithRepayments[];
}

function daysAgo(date: Date | string) {
  return Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
}

function AlertBadge({ days }: { days: number }) {
  if (days >= 90) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-400">
        <AlertTriangle className="h-3 w-3" />
        {days}d
      </span>
    );
  }
  if (days >= 60) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700 dark:bg-orange-950/40 dark:text-orange-400">
        <Clock className="h-3 w-3" />
        {days}d
      </span>
    );
  }
  if (days >= 30) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-400">
        <Clock className="h-3 w-3" />
        {days}d
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
      {days}d
    </span>
  );
}

const SELECT_CLASS =
  "h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

function LoanRow({ loan }: { loan: LoanWithRepayments }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editDebtor, setEditDebtor] = useState(loan.debtor);
  const [editAmount, setEditAmount] = useState(String(loan.amount));
  const [editCurrency, setEditCurrency] = useState(loan.currency);
  const [editDescription, setEditDescription] = useState(loan.description ?? "");
  const [editDueDate, setEditDueDate] = useState(
    loan.dueDate ? new Date(loan.dueDate).toISOString().split("T")[0] : ""
  );
  const [repayAmount, setRepayAmount] = useState("");
  const [repayNote, setRepayNote] = useState("");
  const [pending, startTransition] = useTransition();

  function handleEdit() {
    setEditing(true);
    setExpanded(true);
  }

  function handleCancelEdit() {
    setEditing(false);
    setEditDebtor(loan.debtor);
    setEditAmount(String(loan.amount));
    setEditCurrency(loan.currency);
    setEditDescription(loan.description ?? "");
    setEditDueDate(loan.dueDate ? new Date(loan.dueDate).toISOString().split("T")[0] : "");
  }

  function handleSaveEdit() {
    const amt = Number(editAmount);
    if (!editDebtor.trim() || !amt || amt <= 0) return;
    startTransition(async () => {
      await updateLoan(loan.id, {
        debtor: editDebtor.trim(),
        amount: amt,
        currency: editCurrency,
        description: editDescription || undefined,
        dueDate: editDueDate || undefined,
      });
      setEditing(false);
    });
  }

  const totalRepaid = loan.repayments.reduce((s, r) => s + Number(r.amount), 0);
  const remaining = Math.max(0, Number(loan.amount) - totalRepaid);
  const pct = Number(loan.amount) > 0 ? (totalRepaid / Number(loan.amount)) * 100 : 0;
  const days = daysAgo(loan.loanDate);
  const isPaid = loan.status === "PAID" || remaining === 0;

  const sym = loan.currency === "USD" ? "U$S" : "$";
  const fmt = (n: number) => `${sym} ${n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  function handleRepay() {
    const amt = Number(repayAmount);
    if (!amt || amt <= 0) return;
    startTransition(async () => {
      await addRepayment(loan.id, amt, repayNote || undefined);
      setRepayAmount("");
      setRepayNote("");
    });
  }

  function handleMarkPaid() {
    startTransition(async () => { await markLoanPaid(loan.id); });
  }

  function handleDelete() {
    startTransition(async () => { await deleteLoan(loan.id); });
  }

  return (
    <div className={cn("rounded-lg border transition-colors", isPaid && "opacity-60")}>
      {/* Header row */}
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex flex-1 items-center gap-3 p-3 text-left"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-sm">{loan.debtor}</span>
              {isPaid ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-950/40 dark:text-green-400">
                  <CheckCircle2 className="h-3 w-3" />
                  Pagado
                </span>
              ) : (
                <AlertBadge days={days} />
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-muted-foreground">
                {fmt(Number(loan.amount))}
              </span>
              {!isPaid && totalRepaid > 0 && (
                <span className="text-xs text-green-600">— resta {fmt(remaining)}</span>
              )}
              {loan.description && (
                <span className="text-xs text-muted-foreground truncate">· {loan.description}</span>
              )}
            </div>
            {!isPaid && (
              <div className="mt-1.5 h-1 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-green-400 transition-all"
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
            )}
          </div>
          {expanded ? <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />}
        </button>
        {/* Edit button */}
        {!editing && (
          <button
            type="button"
            onClick={handleEdit}
            disabled={pending}
            className="mr-2 rounded p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-50"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Expanded body */}
      {expanded && (
        <div className="border-t px-3 pb-3 pt-2 space-y-3">
          {editing ? (
            /* Edit form */
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Editar préstamo</p>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Deudor"
                  value={editDebtor}
                  onChange={(e) => setEditDebtor(e.target.value)}
                  className="h-8 text-sm col-span-2"
                />
                <select
                  value={editCurrency}
                  onChange={(e) => setEditCurrency(e.target.value as "ARS" | "USD")}
                  className={cn(SELECT_CLASS, "h-8 text-sm")}
                >
                  <option value="ARS">$ ARS</option>
                  <option value="USD">U$S USD</option>
                </select>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Monto"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="h-8 text-sm"
                />
                <Input
                  placeholder="Descripción (opc.)"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="h-8 text-sm col-span-2"
                />
                <div className="col-span-2 space-y-1">
                  <p className="text-xs text-muted-foreground">Vencimiento (opc.)</p>
                  <Input
                    type="date"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    className="h-8 text-sm"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <Button size="sm" className="h-7 text-xs" onClick={handleSaveEdit} disabled={pending || !editDebtor.trim() || !editAmount}>
                  Guardar
                </Button>
                <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={handleCancelEdit} disabled={pending}>
                  <X className="h-3 w-3" />
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Repayments history */}
              {loan.repayments.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Pagos</p>
                  {loan.repayments.map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        {new Date(r.date).toLocaleDateString("es-AR")}
                        {r.note && ` · ${r.note}`}
                      </span>
                      <span className="font-medium text-green-600">{fmt(Number(r.amount))}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Add repayment */}
              {!isPaid && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Registrar pago</p>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder={`Monto (máx ${fmt(remaining)})`}
                      value={repayAmount}
                      onChange={(e) => setRepayAmount(e.target.value)}
                      className="h-8 text-sm"
                    />
                    <Input
                      placeholder="Nota (opc.)"
                      value={repayNote}
                      onChange={(e) => setRepayNote(e.target.value)}
                      className="h-8 text-sm"
                    />
                    <Button size="sm" className="h-8 gap-1" onClick={handleRepay} disabled={pending || !repayAmount}>
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-1">
                {!isPaid && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1 text-green-700 border-green-200 hover:bg-green-50 dark:text-green-400 dark:border-green-900"
                    onClick={handleMarkPaid}
                    disabled={pending}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Marcar pagado
                  </Button>
                )}
                <button
                  onClick={handleDelete}
                  disabled={pending}
                  className="ml-auto rounded p-1 text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function LoansList({ loans }: Props) {
  const active = loans.filter((l) => l.status === "ACTIVE");
  const paid = loans.filter((l) => l.status === "PAID");
  const [showPaid, setShowPaid] = useState(false);

  if (loans.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        No hay préstamos registrados.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {active.map((loan) => <LoanRow key={loan.id} loan={loan} />)}

      {paid.length > 0 && (
        <div>
          <button
            onClick={() => setShowPaid((v) => !v)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
          >
            {showPaid ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {paid.length} préstamo{paid.length > 1 ? "s" : ""} pagado{paid.length > 1 ? "s" : ""}
          </button>
          {showPaid && (
            <div className="space-y-2 mt-1">
              {paid.map((loan) => <LoanRow key={loan.id} loan={loan} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
