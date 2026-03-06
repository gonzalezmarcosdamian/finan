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
import { createInvestment } from "@/app/actions/investments";
import { INVESTMENT_TYPES, BURSATIL_TYPES } from "@/lib/constants/categories";
import type { ExchangeRates } from "@/lib/data/exchange-rates";

const schema = z.object({
  type: z.enum(["STOCK", "CEDEAR", "MUTUAL_FUND", "CRYPTO", "OTHER"]),
  name: z.string().min(1, "Ingresá el nombre"),
  ticker: z.string().optional(),
  quantity: z.number().positive("La cantidad debe ser mayor a cero"),
  purchasePrice: z.number().positive("El precio debe ser mayor a cero"),
  currency: z.enum(["ARS", "USD"]),
});

type FormValues = z.infer<typeof schema>;

const SELECT_CLASS =
  "h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

export function InvestmentForm({ rates }: { rates: ExchangeRates }) {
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
    defaultValues: {
      type: "STOCK",
      currency: "ARS",
    },
  });

  const type = watch("type");
  const currency = watch("currency");
  const quantity = watch("quantity");
  const purchasePrice = watch("purchasePrice");

  const isBursatil = BURSATIL_TYPES.has(type);
  const rate = isBursatil ? rates.ccl : rates.oficial;
  const rateLabel = isBursatil ? "CCL" : "TC oficial";

  const total = quantity > 0 && purchasePrice > 0 ? quantity * purchasePrice : 0;
  const totalStr =
    total > 0
      ? `${currency === "ARS" ? "$" : "U$S"} ${total.toLocaleString("es-AR", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : null;

  const conversionStr =
    total > 0
      ? currency === "ARS"
        ? `≈ U$S ${(total / rate).toLocaleString("es-AR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`
        : `≈ $ ${(total * rate).toLocaleString("es-AR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`
      : null;

  const showTicker = type === "STOCK" || type === "CEDEAR";

  async function onSubmit(data: FormValues) {
    setServerError("");
    const result = await createInvestment(data);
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
          Nueva inversión
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nueva inversión</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Type */}
          <div className="space-y-1.5">
            <Label>Tipo</Label>
            <select {...register("type")} className={SELECT_CLASS}>
              {INVESTMENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {isBursatil && (
              <p className="text-xs text-blue-600 dark:text-blue-400">
                Bursátil: se aplica TC CCL (${rate.toLocaleString("es-AR")})
              </p>
            )}
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <Label>Nombre</Label>
            <Input
              placeholder={
                type === "STOCK"
                  ? "Ej: Galicia"
                  : type === "CEDEAR"
                  ? "Ej: Apple"
                  : type === "MUTUAL_FUND"
                  ? "Ej: Compass Ahorro ARS"
                  : "Nombre"
              }
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* Ticker (stocks/CEDEARs only) */}
          {showTicker && (
            <div className="space-y-1.5">
              <Label>
                Ticker{" "}
                <span className="text-muted-foreground">(opcional)</span>
              </Label>
              <Input
                placeholder={type === "STOCK" ? "Ej: GGAL" : "Ej: AAPL"}
                {...register("ticker")}
              />
            </div>
          )}

          {/* Currency */}
          <div className="space-y-1.5">
            <Label>Moneda del precio</Label>
            <select {...register("currency")} className={SELECT_CLASS}>
              <option value="ARS">$ ARS</option>
              <option value="USD">U$S USD</option>
            </select>
          </div>

          {/* Quantity + Purchase price */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Cantidad</Label>
              <Input
                type="number"
                step="0.000001"
                min="0"
                placeholder="0"
                {...register("quantity", { valueAsNumber: true })}
              />
              {errors.quantity && (
                <p className="text-xs text-red-500">{errors.quantity.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Precio unitario</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                {...register("purchasePrice", { valueAsNumber: true })}
              />
              {errors.purchasePrice && (
                <p className="text-xs text-red-500">
                  {errors.purchasePrice.message}
                </p>
              )}
            </div>
          </div>

          {/* Total preview */}
          {totalStr && (
            <div className="rounded-md bg-muted px-3 py-2.5 text-sm">
              <span className="text-muted-foreground">Total: </span>
              <span className="font-medium">{totalStr}</span>
              {conversionStr && (
                <span className="text-muted-foreground">
                  {" "}
                  {conversionStr}{" "}
                  <span className="text-xs">
                    ({rateLabel}: ${rate.toLocaleString("es-AR")})
                  </span>
                </span>
              )}
            </div>
          )}

          {serverError && (
            <p className="text-sm text-red-500">{serverError}</p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Guardando..." : "Guardar inversión"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
