"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCategory, deleteCategory, seedDefaultCategories } from "@/app/actions/categories";
import type { CategoryRow } from "@/lib/data/categories";
import { cn } from "@/lib/utils/cn";

interface Props {
  categories: CategoryRow[];
}

const SELECT_CLASS =
  "h-9 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring";

function GroupBlock({
  group,
  items,
  type,
}: {
  group: string;
  items: CategoryRow[];
  type: "INCOME" | "EXPENSE";
}) {
  const [open, setOpen] = useState(true);
  const [pending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState("");

  function handleAdd() {
    if (!newName.trim()) return;
    setError("");
    startTransition(async () => {
      const result = await createCategory({ type, group, name: newName.trim() });
      if (result.error) {
        setError(result.error);
      } else {
        setNewName("");
        setShowAdd(false);
      }
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteCategory(id);
    });
  }

  return (
    <div className="rounded-md border overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between bg-muted/40 px-3 py-2 text-sm font-medium hover:bg-muted/60 transition-colors"
      >
        <span>{group}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{items.length}</span>
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </div>
      </button>

      {open && (
        <div className="divide-y">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between px-3 py-2 text-sm">
              <span>{item.name}</span>
              <button
                onClick={() => handleDelete(item.id)}
                disabled={pending}
                className="text-muted-foreground hover:text-red-500 transition-colors disabled:opacity-40"
                title="Eliminar"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {showAdd ? (
            <div className="flex items-center gap-2 px-3 py-2">
              <Input
                autoFocus
                placeholder="Nombre subcategoría..."
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAdd();
                  if (e.key === "Escape") setShowAdd(false);
                }}
                className="h-7 text-sm"
              />
              <Button size="sm" className="h-7 px-2 shrink-0" onClick={handleAdd} disabled={pending}>
                <Plus className="h-3.5 w-3.5" />
              </Button>
              <button
                onClick={() => setShowAdd(false)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAdd(true)}
              className="flex w-full items-center gap-1.5 px-3 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors"
            >
              <Plus className="h-3 w-3" />
              Agregar subcategoría
            </button>
          )}
          {error && <p className="px-3 pb-2 text-xs text-red-500">{error}</p>}
        </div>
      )}
    </div>
  );
}

function TypeSection({
  type,
  categories,
}: {
  type: "INCOME" | "EXPENSE";
  categories: CategoryRow[];
}) {
  const [pending, startTransition] = useTransition();
  const [newGroup, setNewGroup] = useState("");
  const [newName, setNewName] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState("");

  const filtered = categories.filter((c) => c.type === type);
  const groupMap = new Map<string, CategoryRow[]>();
  for (const c of filtered) {
    if (!groupMap.has(c.group)) groupMap.set(c.group, []);
    groupMap.get(c.group)!.push(c);
  }
  const existingGroups = Array.from(groupMap.keys());

  function handleAddNew() {
    if (!newGroup.trim() || !newName.trim()) return;
    setError("");
    startTransition(async () => {
      const result = await createCategory({ type, group: newGroup.trim(), name: newName.trim() });
      if (result.error) {
        setError(result.error);
      } else {
        setNewGroup("");
        setNewName("");
        setShowAdd(false);
      }
    });
  }

  return (
    <div className="space-y-3">
      {Array.from(groupMap.entries()).map(([group, items]) => (
        <GroupBlock key={group} group={group} items={items} type={type} />
      ))}

      {showAdd ? (
        <div className="rounded-md border p-3 space-y-2">
          <div className="space-y-1">
            <Label className="text-xs">Grupo</Label>
            <input
              list={`groups-${type}`}
              placeholder="Ej: Gastos Fijos"
              value={newGroup}
              onChange={(e) => setNewGroup(e.target.value)}
              className={SELECT_CLASS}
            />
            <datalist id={`groups-${type}`}>
              {existingGroups.map((g) => <option key={g} value={g} />)}
            </datalist>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Subcategoría</Label>
            <Input
              placeholder="Ej: Luz"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleAddNew(); }}
              className="h-9 text-sm"
            />
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex gap-2">
            <Button size="sm" className="h-8" onClick={handleAddNew} disabled={pending}>
              Agregar
            </Button>
            <Button size="sm" variant="ghost" className="h-8" onClick={() => setShowAdd(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 w-full"
          onClick={() => setShowAdd(true)}
        >
          <Plus className="h-3.5 w-3.5" />
          Nueva categoría
        </Button>
      )}
    </div>
  );
}

export function CategorySettings({ categories }: Props) {
  const [tab, setTab] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [seeding, startSeed] = useTransition();

  function handleSeed() {
    startSeed(async () => {
      await seedDefaultCategories();
    });
  }

  const TAB_CLASS = (active: boolean) =>
    cn(
      "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
      active
        ? "border-primary text-primary"
        : "border-transparent text-muted-foreground hover:text-foreground"
    );

  return (
    <div className="space-y-4">
      {categories.length === 0 && (
        <div className="rounded-md border border-dashed p-4 text-center space-y-2">
          <p className="text-sm text-muted-foreground">Sin categorías personalizadas.</p>
          <Button size="sm" variant="outline" onClick={handleSeed} disabled={seeding}>
            {seeding ? "Cargando..." : "Cargar categorías por defecto"}
          </Button>
        </div>
      )}

      <div className="flex border-b">
        <button className={TAB_CLASS(tab === "EXPENSE")} onClick={() => setTab("EXPENSE")}>
          Egresos
        </button>
        <button className={TAB_CLASS(tab === "INCOME")} onClick={() => setTab("INCOME")}>
          Ingresos
        </button>
      </div>

      <TypeSection type={tab} categories={categories} />
    </div>
  );
}
