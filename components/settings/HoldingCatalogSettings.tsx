"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBroker, deleteBroker, createProduct, deleteProduct, seedDefaultBrokers } from "@/app/actions/holding-catalog";
import type { BrokerWithProducts } from "@/lib/data/holding-catalog";
import { cn } from "@/lib/utils/cn";

interface Props {
  brokers: BrokerWithProducts[];
}

const HOLDING_TYPES = [
  { value: "CUENTA_REMUNERADA", label: "Cuenta Remunerada" },
  { value: "FCI_ARS", label: "FCI ARS" },
  { value: "FCI_USD", label: "FCI USD" },
  { value: "USDT", label: "USDT / Stablecoin" },
  { value: "USD_CASH", label: "USD Cash" },
  { value: "PLAZO_FIJO", label: "Plazo Fijo" },
  { value: "ACCIONES_BONOS", label: "Acciones / Bonos / CEDEARs" },
  { value: "OTRO", label: "Otro" },
];

const SELECT_CLASS =
  "h-9 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring";

function BrokerBlock({ broker }: { broker: BrokerWithProducts }) {
  const [open, setOpen] = useState(true);
  const [pending, startTransition] = useTransition();
  const [showAdd, setShowAdd] = useState(false);
  const [prodName, setProdName] = useState("");
  const [prodType, setProdType] = useState("CUENTA_REMUNERADA");
  const [prodCurrency, setProdCurrency] = useState("ARS");
  const [error, setError] = useState("");

  function handleDeleteBroker() {
    if (!confirm(`Eliminar broker "${broker.name}" y todos sus productos?`)) return;
    startTransition(async () => { await deleteBroker(broker.id); });
  }

  function handleDeleteProduct(id: string) {
    startTransition(async () => { await deleteProduct(id); });
  }

  function handleAddProduct() {
    if (!prodName.trim()) return;
    setError("");
    startTransition(async () => {
      const result = await createProduct({
        brokerId: broker.id,
        name: prodName.trim(),
        type: prodType,
        currency: prodCurrency,
      });
      if (result.error) {
        setError(result.error);
      } else {
        setProdName("");
        setShowAdd(false);
      }
    });
  }

  const typeLabel = (val: string) => HOLDING_TYPES.find((t) => t.value === val)?.label ?? val;

  return (
    <div className="rounded-md border overflow-hidden">
      <div className="flex items-center justify-between bg-muted/40 px-3 py-2">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex flex-1 items-center gap-2 text-sm font-medium hover:text-foreground text-left"
        >
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          {broker.name}
          <span className="text-xs text-muted-foreground font-normal">{broker.products.length} productos</span>
        </button>
        <button
          onClick={handleDeleteBroker}
          disabled={pending}
          className="text-muted-foreground hover:text-red-500 transition-colors disabled:opacity-40 ml-2"
          title="Eliminar broker"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {open && (
        <div className="divide-y">
          {broker.products.map((p) => (
            <div key={p.id} className="flex items-center justify-between px-4 py-2 text-sm">
              <div className="min-w-0">
                <span className="font-medium">{p.name}</span>
                <span className="ml-2 text-xs text-muted-foreground">{typeLabel(p.type)} · {p.currency}</span>
              </div>
              <button
                onClick={() => handleDeleteProduct(p.id)}
                disabled={pending}
                className="text-muted-foreground hover:text-red-500 transition-colors disabled:opacity-40 shrink-0"
                title="Eliminar producto"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {showAdd ? (
            <div className="px-4 py-3 space-y-2 bg-muted/10">
              <div className="grid grid-cols-2 gap-2">
                <div className="col-span-2 space-y-1">
                  <Label className="text-xs">Nombre del producto</Label>
                  <Input
                    autoFocus
                    placeholder="Ej: Cuenta ARS, FCI Sigma..."
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Tipo</Label>
                  <select value={prodType} onChange={(e) => setProdType(e.target.value)} className={SELECT_CLASS}>
                    {HOLDING_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Moneda</Label>
                  <select value={prodCurrency} onChange={(e) => setProdCurrency(e.target.value)} className={SELECT_CLASS}>
                    <option value="ARS">$ ARS</option>
                    <option value="USD">U$S USD</option>
                  </select>
                </div>
              </div>
              {error && <p className="text-xs text-red-500">{error}</p>}
              <div className="flex gap-2">
                <Button size="sm" className="h-7" onClick={handleAddProduct} disabled={pending}>Agregar</Button>
                <Button size="sm" variant="ghost" className="h-7" onClick={() => setShowAdd(false)}>Cancelar</Button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAdd(true)}
              className="flex w-full items-center gap-1.5 px-4 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors"
            >
              <Plus className="h-3 w-3" />
              Agregar producto
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function HoldingCatalogSettings({ brokers }: Props) {
  const [pending, startTransition] = useTransition();
  const [newBrokerName, setNewBrokerName] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState("");

  function handleSeed() {
    startTransition(async () => { await seedDefaultBrokers(); });
  }

  function handleAddBroker() {
    if (!newBrokerName.trim()) return;
    setError("");
    startTransition(async () => {
      const result = await createBroker(newBrokerName.trim());
      if (result.error) {
        setError(result.error);
      } else {
        setNewBrokerName("");
        setShowAdd(false);
      }
    });
  }

  return (
    <div className="space-y-3">
      {brokers.length === 0 && (
        <div className="rounded-md border border-dashed p-4 text-center space-y-2">
          <p className="text-sm text-muted-foreground">Sin brokers configurados.</p>
          <Button size="sm" variant="outline" onClick={handleSeed} disabled={pending}>
            {pending ? "Cargando..." : "Cargar brokers por defecto"}
          </Button>
        </div>
      )}

      {brokers.map((b) => <BrokerBlock key={b.id} broker={b} />)}

      {showAdd ? (
        <div className="rounded-md border p-3 space-y-2">
          <Label className="text-xs">Nombre del broker / banco</Label>
          <Input
            autoFocus
            placeholder="Ej: Galicia, Ualá, Binance..."
            value={newBrokerName}
            onChange={(e) => setNewBrokerName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleAddBroker(); }}
            className="h-9 text-sm"
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex gap-2">
            <Button size="sm" className="h-8" onClick={handleAddBroker} disabled={pending}>Agregar</Button>
            <Button size="sm" variant="ghost" className="h-8" onClick={() => setShowAdd(false)}>Cancelar</Button>
          </div>
        </div>
      ) : (
        <Button size="sm" variant="outline" className="w-full gap-1.5" onClick={() => setShowAdd(true)}>
          <Plus className="h-3.5 w-3.5" />
          Nuevo broker / banco
        </Button>
      )}
    </div>
  );
}
