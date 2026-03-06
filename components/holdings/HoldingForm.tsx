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
import { createHolding } from "@/app/actions/holdings";

const HOLDING_TYPES = [
  { value: "CUENTA_REMUNERADA", label: "Cuenta Remunerada" },
  { value: "FCI_ARS", label: "FCI ARS" },
  { value: "FCI_USD", label: "FCI USD" },
  { value: "USDT", label: "USDT / Stablecoin" },
  { value: "USD_CASH", label: "USD" },
  { value: "PLAZO_FIJO", label: "Plazo Fijo" },
  { value: "ACCIONES_BONOS", label: "Acciones / Bonos / CEDEARs / Letras" },
  { value: "OTRO", label: "Otro" },
] as const;

const PLATFORMS = [
  "Galicia",
  "Ualá",
  "Ualá Inversiones",
  "Buenbit",
  "Nexo",
  "Mercado Pago",
  "Cocos",
];

const schema = z.object({
  platform: z.string().min(1, "Ingresá la plataforma"),
  name: z.string().min(1, "Ingresá el nombre"),
  type: z.enum([
    "CUENTA_REMUNERADA",
    "FCI_ARS",
    "FCI_USD",
    "USDT",
    "USD_CASH",
    "PLAZO_FIJO",
    "ACCIONES_BONOS",
    "OTRO",
  ]),
  currency: z.enum(["ARS", "USD"]),
  initialBalance: z.number().positive().optional(),
  initialDate: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const SELECT_CLASS =
  "h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

export function HoldingForm() {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "CUENTA_REMUNERADA",
      currency: "ARS",
      initialDate: new Date().toISOString().split("T")[0],
    },
  });

  async function onSubmit(data: FormValues) {
    setServerError("");
    const result = await createHolding(data);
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
        <Button size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Nueva tenencia
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nueva tenencia</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Platform */}
          <div className="space-y-1.5">
            <Label>Plataforma</Label>
            <input
              list="platforms"
              {...register("platform")}
              placeholder="Ej: Ualá, Cocos, Balanz..."
              className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <datalist id="platforms">
              {PLATFORMS.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
            {errors.platform && (
              <p className="text-xs text-red-500">{errors.platform.message}</p>
            )}
          </div>

          {/* Type */}
          <div className="space-y-1.5">
            <Label>Producto</Label>
            <select {...register("type")} className={SELECT_CLASS}>
              {HOLDING_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <Label>Nombre</Label>
            <Input
              placeholder='Ej: "Cuenta Remunerada", "IRápida", "FIMA"'
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* Currency */}
          <div className="space-y-1.5">
            <Label>Moneda</Label>
            <select {...register("currency")} className={SELECT_CLASS}>
              <option value="ARS">$ ARS</option>
              <option value="USD">U$S USD</option>
            </select>
          </div>

          {/* Initial balance */}
          <div className="space-y-1.5">
            <Label>
              Saldo inicial{" "}
              <span className="text-muted-foreground">(opcional)</span>
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                {...register("initialBalance", { valueAsNumber: true })}
              />
              <Input type="date" {...register("initialDate")} />
            </div>
          </div>

          {serverError && (
            <p className="text-sm text-red-500">{serverError}</p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Guardando..." : "Crear tenencia"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
