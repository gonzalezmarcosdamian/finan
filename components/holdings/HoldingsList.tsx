"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LayoutGrid, List, RefreshCw, Trash2, Pencil } from "lucide-react";
import { HoldingCard } from "./HoldingCard";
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
import { cn } from "@/lib/utils/cn";

const TYPE_LABEL: Record<string, string> = {
  CUENTA_REMUNERADA: "Cta. Rem.",
  FCI_ARS: "FCI ARS",
  FCI_USD: "FCI USD",
  USDT: "USDT",
  USD_CASH: "USD",
  PLAZO_FIJO: "Plazo Fijo",
  ACCIONES_BONOS: "Acc/Bonos",
  OTRO: "Otro",
};

const TYPE_COLOR: Record<string, string> = {
  CUENTA_REMUNERADA: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  FCI_ARS: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  FCI_USD: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  USDT: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  USD_CASH: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  PLAZO_FIJO: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  ACCIONES_BONOS: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  OTRO: "bg-muted text-muted-foreground",
};

const snapshotSchema = z.object({
  date: z.string().min(1),
  balance: z.number().positive(),
});
type SnapshotForm = z.infer<typeof snapshotSchema>;

const HOLDING_TYPES = [
  { value: "CUENTA_REMUNERADA", label: "Cuenta Remunerada" },
  { value: "FCI_ARS", label: "FCI ARS" },
  { value: "FCI_USD", label: "FCI USD" },
  { value: "USDT", label: "USDT / Stablecoin" },
  { value: "USD_CASH", label: "USD" },
  { value: "PLAZO_FIJO", label: "Plazo Fijo" },
  { value: "ACCIONES_BONOS", label: "Acciones / Bonos / CEDEARs" },
  { value: "OTRO", label: "Otro" },
];

const SELECT_CLASS =
  "h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

interface Props {
  holdings: HoldingWithLatest[];
  rates: ExchangeRates;
  latestDate: string;
}

function DaysBadge({ days, isStale }: { days: number; isStale: boolean }) {
  if (!isStale || days <= 0) return null;
  return (
    <span
      className={cn(
        "rounded-full px-1.5 py-0.5 text-xs font-medium shrink-0",
        days > 30
          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
          : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
      )}
    >
      {days}d
    </span>
  );
}

function HoldingRow({
  holding,
  rates,
  latestDate,
}: {
  holding: HoldingWithLatest;
  rates: ExchangeRates;
  latestDate: string;
}) {
  const [openUpdate, setOpenUpdate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editPlatform, setEditPlatform] = useState(holding.platform);
  const [editName, setEditName] = useState(holding.name);
  const [editType, setEditType] = useState(holding.type);
  const [editCurrency, setEditCurrency] = useState(holding.currency);
  const [editPending, startEditTransition] = useTransition();
  const [deletePending, startDelete] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<SnapshotForm>({
    resolver: zodResolver(snapshotSchema),
    defaultValues: { date: new Date().toISOString().split("T")[0] },
  });

  const latest = holding.snapshots[0];
  const balance = latest ? Number(latest.balance) : null;
  const isARS = holding.currency === "ARS";
  const symbol = isARS ? "$" : "U$S";

  const lastDateStr = latest
    ? new Date(latest.date).toISOString().split("T")[0]
    : null;
  const isStale = lastDateStr ? lastDateStr < latestDate : false;
  const daysSince = latest
    ? Math.floor((Date.now() - new Date(latest.date).getTime()) / 86400000)
    : null;

  const usdValue =
    balance != null ? (isARS ? balance / rates.ccl : balance) : 0;

  const lastUpdatedShort = latest
    ? new Date(latest.date).toLocaleDateString("es-AR", { day: "2-digit", month: "short" })
    : null;

  function handleSaveEdit() {
    startEditTransition(async () => {
      await updateHolding(holding.id, {
        platform: editPlatform,
        name: editName,
        type: editType,
        currency: editCurrency,
      });
      setOpenEdit(false);
    });
  }

  async function onSnapshotSubmit(data: SnapshotForm) {
    const result = await addSnapshot({ holdingId: holding.id, ...data });
    if (result?.success) {
      reset({ date: new Date().toISOString().split("T")[0] });
      setOpenUpdate(false);
    }
  }

  function handleDelete() {
    if (!confirm(`Eliminar "${holding.name}"?`)) return;
    startDelete(() => {
      deleteHolding(holding.id);
    });
  }

  const typeColor = TYPE_COLOR[holding.type] ?? TYPE_COLOR.OTRO;
  const typeLabel = TYPE_LABEL[holding.type] ?? "Otro";

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 py-2.5 text-sm",
        isStale && "bg-yellow-50/60 dark:bg-yellow-950/10"
      )}
    >
      {/* Type badge */}
      <span
        className={`hidden sm:inline-flex shrink-0 rounded-full px-1.5 py-0.5 text-xs font-medium ${typeColor}`}
      >
        {typeLabel}
      </span>

      {/* Platform + Name */}
      <div className="flex-1 min-w-0 truncate">
        <span className="font-medium">{holding.platform}</span>
        <span className="text-muted-foreground"> · {holding.name}</span>
      </div>

      {/* Balance */}
      <div className="text-right shrink-0">
        {balance != null ? (
          <>
            <p className="font-semibold tabular-nums text-sm">
              {symbol}{" "}
              {balance.toLocaleString("es-AR", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })}
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {"≈ U$S "}
              {usdValue.toLocaleString("es-AR", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })}
            </p>
          </>
        ) : (
          <span className="text-muted-foreground italic text-xs">sin saldo</span>
        )}
      </div>

      {/* Last updated date */}
      {lastUpdatedShort && (
        <span className={cn(
          "hidden sm:inline shrink-0 text-xs tabular-nums",
          isStale && daysSince != null && daysSince > 30
            ? "text-red-500 dark:text-red-400 font-medium"
            : "text-muted-foreground"
        )}>
          {lastUpdatedShort}
        </span>
      )}

      {/* Days badge */}
      {daysSince != null && <DaysBadge days={daysSince} isStale={isStale} />}

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-0.5">
        <Dialog open={openUpdate} onOpenChange={setOpenUpdate}>
          <DialogTrigger asChild>
            <button
              className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              title="Actualizar saldo"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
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
                  autoFocus
                  {...register("balance", { valueAsNumber: true })}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Guardando..." : "Guardar saldo"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit dialog */}
        <Dialog open={openEdit} onOpenChange={setOpenEdit}>
          <DialogTrigger asChild>
            <button
              className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              title="Editar"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-xs">
            <DialogHeader>
              <DialogTitle>Editar tenencia</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Plataforma</Label>
                <Input value={editPlatform} onChange={(e) => setEditPlatform(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Nombre</Label>
                <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Producto</Label>
                <select
                  value={editType}
                  onChange={(e) => setEditType(e.target.value as typeof editType)}
                  className={SELECT_CLASS}
                >
                  {HOLDING_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Moneda</Label>
                <select
                  value={editCurrency}
                  onChange={(e) => setEditCurrency(e.target.value as "ARS" | "USD")}
                  className={SELECT_CLASS}
                >
                  <option value="ARS">$ ARS</option>
                  <option value="USD">U$S USD</option>
                </select>
              </div>
              <Button className="w-full" onClick={handleSaveEdit} disabled={editPending}>
                {editPending ? "Guardando..." : "Guardar cambios"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <button
          onClick={handleDelete}
          disabled={deletePending}
          className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-red-500 transition-colors disabled:opacity-50"
          title="Eliminar"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function HoldingsList({ holdings, rates, latestDate }: Props) {
  const [view, setView] = useState<"cards" | "list">("cards");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{holdings.length} tenencias</p>
        <div className="flex items-center gap-0.5 rounded-md border p-0.5">
          <button
            onClick={() => setView("cards")}
            title="Tarjetas"
            className={cn(
              "rounded p-1.5 transition-colors",
              view === "cards"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setView("list")}
            title="Listado"
            className={cn(
              "rounded p-1.5 transition-colors",
              view === "list"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <List className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {view === "cards" ? (
        <div className="space-y-2">
          {holdings.map((h) => (
            <HoldingCard key={h.id} holding={h} rates={rates} latestDate={latestDate} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden divide-y">
          {holdings.map((h) => (
            <HoldingRow key={h.id} holding={h} rates={rates} latestDate={latestDate} />
          ))}
        </div>
      )}
    </div>
  );
}
