"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Repeat2, ChevronDown, HandCoins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils/cn";
import { createTransaction } from "@/app/actions/transactions";
import { createRecurring } from "@/app/actions/recurring";
import type { ExchangeRates } from "@/lib/data/exchange-rates";
import type { FormCategories } from "@/lib/data/categories";

const DAY_RULE_OPTIONS = [
  ...Array.from({ length: 28 }, (_, i) => ({ value: String(i + 1), label: `Día ${i + 1}` })),
  { value: "SECOND_TO_LAST", label: "Anteúltimo día" },
  { value: "LAST", label: "Último día" },
];

const schema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.number().positive("El monto debe ser mayor a cero"),
  currency: z.enum(["ARS", "USD"]),
  category: z.string().min(1, "Seleccioná una categoría"),
  description: z.string().optional(),
  date: z.string().min(1, "Seleccioná una fecha"),
  debtor: z.string().optional(),
  dueDate: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const SELECT_CLASS =
  "h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

function isLoanCategory(cat: string) {
  const lower = cat.toLowerCase();
  return lower.includes("préstamo") || lower.includes("prestamo");
}

export function TransactionForm({ rates, categories }: { rates: ExchangeRates; categories?: FormCategories }) {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [dayRule, setDayRule] = useState("1");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "EXPENSE",
      currency: "ARS",
      date: new Date().toISOString().split("T")[0],
    },
  });

  const type = watch("type");
  const currency = watch("currency");
  const amount = watch("amount");
  const category = watch("category");

  const isExpense = type === "EXPENSE";
  const isLoan = isExpense && isLoanCategory(category ?? "");

  useEffect(() => {
    setValue("category", "");
  }, [type, setValue]);

  const conversion =
    amount > 0
      ? currency === "ARS"
        ? `≈ U$S ${(amount / rates.oficial).toLocaleString("es-AR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`
        : `≈ $ ${(amount * rates.oficial).toLocaleString("es-AR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`
      : null;

  async function onSubmit(data: FormValues) {
    setServerError("");
    const result = await createTransaction(data);
    if (result?.error) {
      setServerError(result.error);
      return;
    }
    if (isRecurring) {
      await createRecurring({
        type: data.type,
        amount: data.amount,
        currency: data.currency,
        category: data.category,
        description: data.description,
        dayRule,
      });
    }
    reset();
    setIsRecurring(false);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Nueva
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nueva transacción</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Type toggle */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setValue("type", "EXPENSE")}
              className={cn(
                "rounded-md border py-2.5 text-sm font-medium transition-colors",
                type === "EXPENSE"
                  ? "border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-400"
                  : "border-input text-muted-foreground hover:bg-accent"
              )}
            >
              Egreso
            </button>
            <button
              type="button"
              onClick={() => setValue("type", "INCOME")}
              className={cn(
                "rounded-md border py-2.5 text-sm font-medium transition-colors",
                type === "INCOME"
                  ? "border-green-300 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950/40 dark:text-green-400"
                  : "border-input text-muted-foreground hover:bg-accent"
              )}
            >
              Ingreso
            </button>
          </div>

          {/* Amount + Currency */}
          <div className="space-y-1.5">
            <Label>Monto</Label>
            <div className="flex gap-2">
              <select
                {...register("currency")}
                className={cn(SELECT_CLASS, "w-28 shrink-0")}
              >
                <option value="ARS">$ ARS</option>
                <option value="USD">U$S USD</option>
              </select>
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                {...register("amount", { valueAsNumber: true })}
              />
            </div>
            {conversion && (
              <p className="text-xs text-muted-foreground">
                {conversion}{" "}
                <span className="opacity-70">
                  (TC oficial: ${rates.oficial.toLocaleString("es-AR")})
                </span>
              </p>
            )}
            {errors.amount && (
              <p className="text-xs text-red-500">{errors.amount.message}</p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label>Categoría</Label>
            <select {...register("category")} className={SELECT_CLASS}>
              <option value="">Seleccioná...</option>
              {isExpense
                ? (categories?.expense ?? []).map((group) => (
                    <optgroup key={group.group} label={group.group}>
                      {group.items.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </optgroup>
                  ))
                : (categories?.income ?? []).flatMap((g) => g.items).map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))
              }
            </select>
            {errors.category && (
              <p className="text-xs text-red-500">{errors.category.message}</p>
            )}
          </div>

          {/* Loan fields — shown when category is "Préstamos" */}
          {isLoan && (
            <div className="rounded-md border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/20 p-3 space-y-3">
              <p className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                <HandCoins className="h-3.5 w-3.5" />
                Datos del préstamo
              </p>
              <div className="space-y-1.5">
                <Label className="text-xs">A quién le prestás <span className="text-red-500">*</span></Label>
                <Input
                  placeholder="Nombre del deudor"
                  {...register("debtor")}
                  className="h-9"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Vencimiento <span className="text-muted-foreground">(opcional)</span></Label>
                <Input type="date" {...register("dueDate")} className="h-9" />
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-1.5">
            <Label>
              Descripción{" "}
              <span className="text-muted-foreground">(opcional)</span>
            </Label>
            <Input
              placeholder="Ej: supermercado DIA"
              {...register("description")}
            />
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <Label>Fecha</Label>
            <Input type="date" {...register("date")} />
            {errors.date && (
              <p className="text-xs text-red-500">{errors.date.message}</p>
            )}
          </div>

          {/* Recurrente (collapsible) — oculto para préstamos */}
          {!isLoan && <div className="rounded-md border border-dashed">
            <button
              type="button"
              onClick={() => setIsRecurring((v) => !v)}
              className="flex w-full items-center justify-between px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <span className="flex items-center gap-2">
                <Repeat2 className="h-4 w-4" />
                {isRecurring ? "Es recurrente" : "¿Es recurrente?"}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${isRecurring ? "rotate-180" : ""}`}
              />
            </button>
            {isRecurring && (
              <div className="border-t px-3 pb-3 pt-2.5 space-y-1.5">
                <Label className="text-xs">Se repite el</Label>
                <select
                  value={dayRule}
                  onChange={(e) => setDayRule(e.target.value)}
                  className={SELECT_CLASS}
                >
                  {DAY_RULE_OPTIONS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>}

          {serverError && (
            <p className="text-sm text-red-500">{serverError}</p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting
              ? "Guardando..."
              : isRecurring
              ? "Guardar + agregar recurrente"
              : isLoan
              ? "Guardar + registrar préstamo"
              : "Guardar transacción"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
