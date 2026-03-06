"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { RefreshCw, Trash2, TrendingUp, TrendingDown, ChevronDown, Pencil } from "lucide-react";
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
import { addSnapshot, deleteHolding, updateHolding } from "@/app/actions/holdings";
import type { HoldingWithLatest } from "@/lib/data/holdings";
import type { ExchangeRates } from "@/lib/data/exchange-rates";

const TYPE_CONFIG: Record<string, { label: string; color: string }> = {
  CUENTA_REMUNERADA: {
    label: "Cta. Remunerada",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
  FCI_ARS: {
    label: "FCI ARS",
    color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  },
  FCI_USD: {
    label: "FCI USD",
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
  USDT: {
    label: "USDT",
    color: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  },
  USD_CASH: {
    label: "USD",
    color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  },
  PLAZO_FIJO: {
    label: "Plazo Fijo",
    color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  },
  ACCIONES_BONOS: {
    label: "Acciones / Bonos",
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  },
  OTRO: {
    label: "Otro",
    color: "bg-muted text-muted-foreground",
  },
};

const snapshotSchema = z.object({
  date: z.string().min(1),
  balance: z.number().positive("El saldo debe ser mayor a cero"),
});
type SnapshotForm = z.infer<typeof snapshotSchema>;

const HOLDING_TYPES = [
  { value: "CUENTA_REMUNERADA", label: "Cuenta Remunerada" },
  { value: "FCI_ARS", label: "FCI ARS" },
  { value: "FCI_USD", label: "FCI USD" },
  { value: "USDT", label: "USDT / Stablecoin" },
  { value: "USD_CASH", label: "USD" },
  { value: "PLAZO_FIJO", label: "Plazo Fijo" },
  { value: "ACCIONES_BONOS", label: "Acciones / Bonos / CEDEARs / Letras" },
  { value: "OTRO", label: "Otro" },
];

const SELECT_CLASS =
  "h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

interface Props {
  holding: HoldingWithLatest;
  rates: ExchangeRates;
  latestDate: string;
}

function StaleBadge({ days }: { days: number }) {
  const isAlert = days > 30;
  return (
    <span
      className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-xs font-medium ${
        isAlert
          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
          : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
      }`}
    >
      {days}d sin act.
    </span>
  );
}

function DeltaBadge({ delta, pct }: { delta: number; pct: number }) {
  const positive = delta >= 0;
  const Icon = positive ? TrendingUp : TrendingDown;
  const color = positive
    ? "text-emerald-600 dark:text-emerald-400"
    : "text-red-500 dark:text-red-400";
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${color}`}>
      <Icon className="h-3 w-3" />
      {positive ? "+" : ""}
      {delta.toLocaleString("es-AR", { maximumFractionDigits: 0 })}{" "}
      ({positive ? "+" : ""}{pct.toFixed(1)}%)
    </span>
  );
}

function EditHoldingForm({
  holding,
  onSuccess,
  error,
  setError,
}: {
  holding: HoldingWithLatest;
  onSuccess: () => void;
  error: string;
  setError: (e: string) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [platform, setPlatform] = useState(holding.platform);
  const [name, setName] = useState(holding.name);
  const [type, setType] = useState(holding.type);
  const [currency, setCurrency] = useState(holding.currency);

  function handleSave() {
    setError("");
    startTransition(async () => {
      const result = await updateHolding(holding.id, { platform, name, type, currency });
      if (result?.error) setError(result.error);
      else onSuccess();
    });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label>Plataforma</Label>
        <Input value={platform} onChange={(e) => setPlatform(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label>Nombre</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label>Producto</Label>
        <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className={SELECT_CLASS}>
          {HOLDING_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label>Moneda</Label>
        <select value={currency} onChange={(e) => setCurrency(e.target.value as "ARS" | "USD")} className={SELECT_CLASS}>
          <option value="ARS">$ ARS</option>
          <option value="USD">U$S USD</option>
        </select>
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      <Button className="w-full" onClick={handleSave} disabled={isPending}>
        {isPending ? "Guardando..." : "Guardar cambios"}
      </Button>
    </div>
  );
}

export function HoldingCard({ holding, rates, latestDate }: Props) {
  const [open, setOpen] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [deletePending, startDelete] = useTransition();
  const [editError, setEditError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SnapshotForm>({
    resolver: zodResolver(snapshotSchema),
    defaultValues: { date: new Date().toISOString().split("T")[0] },
  });

  const latest = holding.snapshots[0];
  const previous = holding.snapshots[1];
  const first = holding.firstSnapshot;

  const balance = latest ? Number(latest.balance) : null;
  const prevBalance = previous ? Number(previous.balance) : null;
  const firstBalance = first ? Number(first.balance) : null;

  const isARS = holding.currency === "ARS";
  const symbol = isARS ? "$" : "U$S";
  const typeConfig = TYPE_CONFIG[holding.type] ?? TYPE_CONFIG.OTRO;

  // Stale detection
  const lastDateStr = latest
    ? new Date(latest.date).toISOString().split("T")[0]
    : null;
  const isStale = lastDateStr ? lastDateStr < latestDate : false;
  const daysSince = latest
    ? Math.floor((Date.now() - new Date(latest.date).getTime()) / 86400000)
    : null;

  // Delta desde última actualización
  const recentDelta =
    balance != null && prevBalance != null ? balance - prevBalance : null;
  const recentDeltaPct =
    recentDelta != null && prevBalance! > 0
      ? (recentDelta / prevBalance!) * 100
      : null;

  // Delta absoluto desde primera carga (solo si hay más de 1 snapshot y el first es distinto al previous)
  const showAbsDelta =
    firstBalance != null &&
    balance != null &&
    firstBalance !== prevBalance; // evitar duplicar si solo hay 2 snapshots iguales
  const absDelta = showAbsDelta ? balance! - firstBalance! : null;
  const absDeltaPct =
    absDelta != null && firstBalance! > 0
      ? (absDelta / firstBalance!) * 100
      : null;

  const conversion =
    balance != null && balance > 0
      ? isARS
        ? `≈ U$S ${(balance / rates.ccl).toLocaleString("es-AR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`
        : `≈ $ ${(balance * rates.ccl).toLocaleString("es-AR", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          })}`
      : null;

  const lastUpdated = latest
    ? new Date(latest.date).toLocaleDateString("es-AR", {
        day: "2-digit",
        month: "short",
      })
    : null;

  const prevDate = previous
    ? new Date(previous.date).toLocaleDateString("es-AR", {
        day: "2-digit",
        month: "short",
      })
    : null;

  async function onSnapshotSubmit(data: SnapshotForm) {
    const result = await addSnapshot({ holdingId: holding.id, ...data });
    if (result?.success) {
      reset({ date: new Date().toISOString().split("T")[0] });
      setOpen(false);
    }
  }

  function handleDelete() {
    if (!confirm(`¿Eliminar la tenencia "${holding.name}"?`)) return;
    startDelete(() => {
      deleteHolding(holding.id);
    });
  }

  // Build movements from all snapshots (newest first → reverse for display oldest-first)
  const movements = [...holding.snapshots].reverse().map((snap, i, arr) => {
    const prev = arr[i - 1];
    const bal = Number(snap.balance);
    const delta = prev != null ? bal - Number(prev.balance) : null;
    const pct = delta != null && Number(prev!.balance) > 0
      ? (delta / Number(prev!.balance)) * 100
      : null;
    return { snap, delta, pct };
  });

  return (
    <div className={`group rounded-lg border bg-card shadow-sm ${isStale ? "border-yellow-300 dark:border-yellow-800" : ""}`}>
      <div className="flex items-start gap-3 p-4">
      {/* Left: info */}
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeConfig.color}`}>
            {typeConfig.label}
          </span>
          <span className="text-xs text-muted-foreground">{holding.platform}</span>
          {isStale && daysSince != null && <StaleBadge days={daysSince} />}
        </div>

        <p className="text-sm font-semibold leading-tight">{holding.name}</p>

        {balance != null ? (
          <div className="space-y-0.5">
            <p className="text-lg font-bold leading-tight">
              {symbol}{" "}
              {balance.toLocaleString("es-AR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
            {conversion && (
              <p className="text-xs text-muted-foreground">
                {conversion} <span className="opacity-60">(CCL)</span>
              </p>
            )}

            {/* Delta última actualización */}
            {recentDelta != null && recentDeltaPct != null && (
              <div className="flex items-center gap-1.5 pt-0.5">
                <DeltaBadge delta={recentDelta} pct={recentDeltaPct} />
                {prevDate && (
                  <span className="text-xs text-muted-foreground">vs {prevDate}</span>
                )}
              </div>
            )}

            {/* Delta absoluto desde inicio */}
            {absDelta != null && absDeltaPct != null && (
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">Total:</span>
                <DeltaBadge delta={absDelta} pct={absDeltaPct} />
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic">Sin saldo registrado</p>
        )}

        {lastUpdated && (
          <p className={`text-xs ${isStale && daysSince != null && daysSince > 30 ? "text-red-500 dark:text-red-400 font-medium" : "text-muted-foreground"}`}>
            Act.: {lastUpdated}
            {daysSince != null && daysSince > 0 && (
              <span className="ml-1 opacity-70">({daysSince}d)</span>
            )}
          </p>
        )}
      </div>

      {/* Right: actions */}
      <div className="flex shrink-0 flex-col gap-1.5">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs">
              <RefreshCw className="h-3.5 w-3.5" />
              Actualizar
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-xs">
            <DialogHeader>
              <DialogTitle>
                {holding.platform} — {holding.name}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSnapshotSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Fecha</Label>
                <Input type="date" {...register("date")} />
              </div>
              <div className="space-y-1.5">
                <Label>Saldo ({symbol})</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  autoFocus
                  {...register("balance", { valueAsNumber: true })}
                />
                {errors.balance && (
                  <p className="text-xs text-red-500">{errors.balance.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Guardando..." : "Guardar saldo"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit holding */}
        <Dialog open={openEdit} onOpenChange={setOpenEdit}>
          <DialogTrigger asChild>
            <button className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-input px-2 text-xs text-muted-foreground transition-colors hover:bg-accent">
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-xs">
            <DialogHeader>
              <DialogTitle>Editar tenencia</DialogTitle>
            </DialogHeader>
            <EditHoldingForm
              holding={holding}
              onSuccess={() => setOpenEdit(false)}
              error={editError}
              setError={setEditError}
            />
          </DialogContent>
        </Dialog>

        <button
          onClick={handleDelete}
          disabled={deletePending}
          className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-input px-2 text-xs text-muted-foreground transition-colors hover:border-red-300 hover:text-red-500 disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      </div>{/* end top row */}

      {/* Movement history toggle */}
      {movements.length > 0 && (
        <>
          <button
            onClick={() => setShowHistory((v) => !v)}
            className="flex w-full items-center justify-between border-t px-4 py-2 text-xs text-muted-foreground hover:bg-muted/40 transition-colors"
          >
            <span>Movimientos ({movements.length})</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${showHistory ? "rotate-180" : ""}`}
            />
          </button>

          {showHistory && (
            <div className="border-t divide-y divide-border">
              {movements.map(({ snap, delta, pct }, i) => {
                const bal = Number(snap.balance);
                const dateStr = new Date(snap.date).toLocaleDateString("es-AR", {
                  day: "2-digit",
                  month: "short",
                  year: "2-digit",
                });
                return (
                  <div key={snap.date.toString()} className="flex items-center justify-between px-4 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground w-16">{dateStr}</span>
                      {i === 0 && (
                        <span className="text-xs text-muted-foreground italic">inicio</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-right">
                      <span className="text-xs font-medium">
                        {symbol} {bal.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      {delta != null && pct != null && (
                        <DeltaBadge delta={delta} pct={pct} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
