"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, ChevronRight, SkipForward, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { addSnapshot } from "@/app/actions/holdings";
import type { HoldingWithLatest } from "@/lib/data/holdings";

interface Props {
  holdings: HoldingWithLatest[];
  closingDate: string;  // YYYY-MM-DD — last day of the month to close
  monthLabel: string;   // e.g. "marzo 2026"
}

export function MonthCloseWizard({ holdings, closingDate, monthLabel }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [balances, setBalances] = useState<Record<string, string>>(
    Object.fromEntries(
      holdings.map((h) => [
        h.id,
        h.snapshots[0] ? String(Number(h.snapshots[0].balance)) : "",
      ])
    )
  );
  const [pending, startTransition] = useTransition();

  const current = holdings[step];
  const isLast = step === holdings.length - 1;
  const sym = current?.currency === "USD" ? "U$S" : "$";

  const closingDisplay = new Date(closingDate + "T12:00:00").toLocaleDateString(
    "es-AR",
    { day: "numeric", month: "long" }
  );

  function handleOpen() {
    setStep(0);
    setDone(false);
    setOpen(true);
  }

  function advance() {
    if (isLast) {
      setDone(true);
    } else {
      setStep((s) => s + 1);
    }
  }

  function handleSave() {
    const bal = Number(balances[current.id]);
    if (!bal || bal <= 0) {
      advance();
      return;
    }
    startTransition(async () => {
      await addSnapshot({ holdingId: current.id, date: closingDate, balance: bal });
      advance();
    });
  }

  function handleClose() {
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      {/* Banner */}
      <div className="flex items-center gap-3 rounded-md border border-blue-300 bg-blue-50 px-3 py-2.5 dark:border-blue-800 dark:bg-blue-950/30">
        <CalendarCheck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
            Cierre de {monthLabel}
          </p>
          <p className="text-xs text-blue-600 dark:text-blue-400">
            {holdings.length}{" "}
            {holdings.length === 1 ? "tenencia sin" : "tenencias sin"} saldo al{" "}
            {closingDisplay}
          </p>
        </div>
        <Button
          size="sm"
          className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-700 dark:hover:bg-blue-600"
          onClick={handleOpen}
        >
          Actualizar todas
        </Button>
      </div>

      {/* Wizard Dialog */}
      <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
        <DialogContent className="max-w-sm">
          {done ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <div className="rounded-full bg-green-100 p-4 dark:bg-green-900/30">
                <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-lg font-semibold">¡Cierre completado!</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Tenencias actualizadas al cierre de {monthLabel}.
                </p>
              </div>
              <Button className="w-full" onClick={handleClose}>
                Listo
              </Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <DialogTitle>Cierre de {monthLabel}</DialogTitle>
                  <span className="text-sm font-normal text-muted-foreground">
                    {step + 1} / {holdings.length}
                  </span>
                </div>
              </DialogHeader>

              {/* Progress bar */}
              <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${((step + 1) / holdings.length) * 100}%` }}
                />
              </div>

              {current && (
                <div className="space-y-4">
                  {/* Holding info */}
                  <div className="rounded-md bg-muted/50 px-3 py-2.5">
                    <p className="font-medium text-sm">{current.platform}</p>
                    <p className="text-xs text-muted-foreground">{current.name}</p>
                    {current.snapshots[0] && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Último saldo:{" "}
                        <span className="font-medium">
                          {sym}{" "}
                          {Number(current.snapshots[0].balance).toLocaleString(
                            "es-AR",
                            { minimumFractionDigits: 0, maximumFractionDigits: 0 }
                          )}
                        </span>{" "}
                        (
                        {new Date(current.snapshots[0].date).toLocaleDateString(
                          "es-AR",
                          { day: "2-digit", month: "short" }
                        )}
                        )
                      </p>
                    )}
                  </div>

                  {/* Balance input */}
                  <div className="space-y-1.5">
                    <Label>
                      Saldo al cierre ({sym}){" "}
                      <span className="text-muted-foreground font-normal">
                        — {closingDisplay}
                      </span>
                    </Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      autoFocus
                      value={balances[current.id]}
                      onChange={(e) =>
                        setBalances((prev) => ({
                          ...prev,
                          [current.id]: e.target.value,
                        }))
                      }
                      placeholder={`${sym} 0`}
                    />
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-2">
                    <Button
                      className="flex-1 gap-1.5"
                      onClick={handleSave}
                      disabled={pending || !balances[current.id]}
                    >
                      {pending
                        ? "Guardando..."
                        : isLast
                        ? "Guardar y cerrar"
                        : "Guardar"}
                      {!pending && !isLast && <ChevronRight className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="outline"
                      className="gap-1.5"
                      onClick={() => advance()}
                      disabled={pending}
                    >
                      <SkipForward className="h-4 w-4" />
                      Saltar
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
