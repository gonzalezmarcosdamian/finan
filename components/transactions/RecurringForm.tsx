"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus } from "lucide-react";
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
import { createRecurring } from "@/app/actions/recurring";
import { EXPENSE_CATEGORIES_GROUPED, INCOME_CATEGORIES } from "@/lib/constants/categories";

const DAY_RULE_OPTIONS = [
  ...Array.from({ length: 28 }, (_, i) => ({ value: String(i + 1), label: `Día ${i + 1}` })),
  { value: "SECOND_TO_LAST", label: "Anteúltimo día del mes" },
  { value: "LAST", label: "Último día del mes" },
];

const schema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.number().positive("El monto debe ser positivo"),
  currency: z.enum(["ARS", "USD"]),
  category: z.string().min(1, "Ingresá la categoría"),
  description: z.string().optional(),
  dayRule: z.string().min(1, "Seleccioná el día"),
});

type FormValues = z.infer<typeof schema>;

const SELECT_CLASS =
  "h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

export function RecurringForm() {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: "EXPENSE", currency: "ARS", dayRule: "1" },
  });

  const type = watch("type");
  const isExpense = type === "EXPENSE";

  async function onSubmit(data: FormValues) {
    setServerError("");
    const result = await createRecurring({ ...data, amount: Number(data.amount) });
    if (result?.error) {
      setServerError(result.error);
    } else {
      reset();
      setOpen(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Nueva recurrente
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transacción recurrente</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Type */}
          <div className="space-y-1.5">
            <Label>Tipo</Label>
            <select {...register("type")} className={SELECT_CLASS}>
              <option value="EXPENSE">Egreso</option>
              <option value="INCOME">Ingreso</option>
            </select>
          </div>

          {/* Amount + Currency */}
          <div className="space-y-1.5">
            <Label>Monto</Label>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                {...register("amount", { valueAsNumber: true })}
              />
              <select {...register("currency")} className={SELECT_CLASS}>
                <option value="ARS">$ ARS</option>
                <option value="USD">U$S USD</option>
              </select>
            </div>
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
                ? EXPENSE_CATEGORIES_GROUPED.map((group) => (
                    <optgroup key={group.group} label={group.group}>
                      {group.items.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </optgroup>
                  ))
                : INCOME_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))
              }
            </select>
            {errors.category && (
              <p className="text-xs text-red-500">{errors.category.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label>
              Descripción{" "}
              <span className="text-muted-foreground">(opcional)</span>
            </Label>
            <Input placeholder="Ej: Netflix, Expensas..." {...register("description")} />
          </div>

          {/* Day rule */}
          <div className="space-y-1.5">
            <Label>Se repite el</Label>
            <select {...register("dayRule")} className={SELECT_CLASS}>
              {DAY_RULE_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
            {errors.dayRule && (
              <p className="text-xs text-red-500">{errors.dayRule.message}</p>
            )}
          </div>

          {serverError && (
            <p className="text-sm text-red-500">{serverError}</p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Guardando..." : "Crear recurrente"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
