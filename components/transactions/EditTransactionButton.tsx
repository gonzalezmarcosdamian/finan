"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, ChevronDown } from "lucide-react";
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
import { updateTransaction } from "@/app/actions/transactions";
import { createRecurring } from "@/app/actions/recurring";
import type { FormCategories } from "@/lib/data/categories";

const DAY_RULES = [
  { value: "1", label: "Día 1" },
  { value: "5", label: "Día 5" },
  { value: "10", label: "Día 10" },
  { value: "15", label: "Día 15" },
  { value: "20", label: "Día 20" },
  { value: "25", label: "Día 25" },
  { value: "LAST", label: "Último día del mes" },
  { value: "SECOND_TO_LAST", label: "Anteúltimo día" },
];

const schema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.number().positive("El monto debe ser mayor a cero"),
  currency: z.enum(["ARS", "USD"]),
  category: z.string().min(1, "Seleccioná una categoría"),
  description: z.string().optional(),
  date: z.string().min(1),
});

type FormValues = z.infer<typeof schema>;

const SELECT_CLASS =
  "h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

interface Props {
  id: string;
  defaultValues: FormValues;
  categories?: FormCategories;
}

export function EditTransactionButton({ id, defaultValues, categories }: Props) {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [dayRule, setDayRule] = useState("1");
  const [showRecurring, setShowRecurring] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const type = watch("type");
  const isExpense = type === "EXPENSE";

  async function onSubmit(data: FormValues) {
    setServerError("");
    const result = await updateTransaction(id, data);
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
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Editar"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar movimiento</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Type */}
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
              <select {...register("currency")} className={cn(SELECT_CLASS, "w-28 shrink-0")}>
                <option value="ARS">$ ARS</option>
                <option value="USD">U$S USD</option>
              </select>
              <Input
                type="number"
                step="0.01"
                min="0"
                {...register("amount", { valueAsNumber: true })}
              />
            </div>
            {errors.amount && <p className="text-xs text-red-500">{errors.amount.message}</p>}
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
            {errors.category && <p className="text-xs text-red-500">{errors.category.message}</p>}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label>Descripción <span className="text-muted-foreground">(opcional)</span></Label>
            <Input {...register("description")} />
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <Label>Fecha</Label>
            <Input type="date" {...register("date")} />
          </div>

          {/* Recurring toggle */}
          <div className="rounded-md border overflow-hidden">
            <button
              type="button"
              onClick={() => setShowRecurring((v) => !v)}
              className="flex w-full items-center justify-between px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted/40 transition-colors"
            >
              <span>¿Marcar como recurrente?</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${showRecurring ? "rotate-180" : ""}`} />
            </button>
            {showRecurring && (
              <div className="border-t px-3 py-3 space-y-3 bg-muted/20">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="rounded"
                  />
                  Agregar a recurrentes
                </label>
                {isRecurring && (
                  <div className="space-y-1.5">
                    <Label>Día del mes</Label>
                    <select
                      value={dayRule}
                      onChange={(e) => setDayRule(e.target.value)}
                      className={SELECT_CLASS}
                    >
                      {DAY_RULES.map((r) => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>

          {serverError && <p className="text-sm text-red-500">{serverError}</p>}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Guardando..." : isRecurring ? "Guardar + agregar recurrente" : "Guardar cambios"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
