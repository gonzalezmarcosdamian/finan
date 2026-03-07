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
import type { BrokerWithProducts } from "@/lib/data/holding-catalog";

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

interface Props {
  brokers?: BrokerWithProducts[];
}

export function HoldingForm({ brokers = [] }: Props) {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");
  const [selectedBrokerId, setSelectedBrokerId] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "CUENTA_REMUNERADA",
      currency: "ARS",
      initialDate: new Date().toISOString().split("T")[0],
    },
  });

  const selectedBroker = brokers.find((b) => b.id === selectedBrokerId);
  const brokerProducts = selectedBroker?.products ?? [];

  function handleBrokerChange(brokerId: string) {
    setSelectedBrokerId(brokerId);
    const broker = brokers.find((b) => b.id === brokerId);
    if (broker) setValue("platform", broker.name);
  }

  function handleProductChange(productId: string) {
    const product = brokerProducts.find((p) => p.id === productId);
    if (product) {
      setValue("name", product.name);
      setValue("type", product.type as FormValues["type"]);
      setValue("currency", product.currency as "ARS" | "USD");
    }
  }

  async function onSubmit(data: FormValues) {
    setServerError("");
    const result = await createHolding(data);
    if (result?.error) {
      setServerError(result.error);
    } else {
      reset();
      setSelectedBrokerId("");
      setOpen(false);
    }
  }

  const platformNames = brokers.map((b) => b.name);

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

          {/* Broker quick-select (from catalog) */}
          {brokers.length > 0 && (
            <div className="space-y-1.5">
              <Label>Broker / Banco <span className="text-muted-foreground">(catálogo)</span></Label>
              <select
                value={selectedBrokerId}
                onChange={(e) => handleBrokerChange(e.target.value)}
                className={SELECT_CLASS}
              >
                <option value="">Seleccioná o completá manualmente</option>
                {brokers.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Product quick-select */}
          {brokerProducts.length > 0 && (
            <div className="space-y-1.5">
              <Label>Producto</Label>
              <select
                defaultValue=""
                onChange={(e) => handleProductChange(e.target.value)}
                className={SELECT_CLASS}
              >
                <option value="">Seleccioná producto...</option>
                {brokerProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.currency}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Platform (manual / overrideable) */}
          <div className="space-y-1.5">
            <Label>Plataforma</Label>
            <input
              list="platforms-catalog"
              {...register("platform")}
              placeholder="Ej: Supervielle, Cocos, Balanz..."
              className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <datalist id="platforms-catalog">
              {platformNames.map((p) => <option key={p} value={p} />)}
            </datalist>
            {errors.platform && (
              <p className="text-xs text-red-500">{errors.platform.message}</p>
            )}
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <Label>Nombre / Instrumento</Label>
            <Input
              placeholder='Ej: "Cuenta ARS", "IRápida", "FIMA"'
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* Type */}
          <div className="space-y-1.5">
            <Label>Tipo de producto</Label>
            <select {...register("type")} className={SELECT_CLASS}>
              {HOLDING_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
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
