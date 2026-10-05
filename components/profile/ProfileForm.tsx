"use client";

import { useState, useTransition } from "react";
import { Pencil, Check, X, LogOut, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateProfile } from "@/app/actions/profile";
import { logout } from "@/app/actions/auth";
import { cn } from "@/lib/utils/cn";

interface Props {
  name: string;
  email: string;
  plan: "FREE" | "PREMIUM";
  memberSince: string;
  initials: string;
  avatarColor: string;
  isAdmin?: boolean;
}

function PlanBadge({ plan }: { plan: "FREE" | "PREMIUM" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        plan === "PREMIUM"
          ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
          : "bg-muted text-muted-foreground"
      )}
    >
      {plan === "PREMIUM" ? "Premium" : "Free"}
    </span>
  );
}

function ClientPreview() {
  return (
    <div className="rounded-lg border border-dashed border-muted-foreground/30 bg-muted/30 p-4 space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Vista de cliente (Plan Free)
      </p>
      <div className="space-y-2 text-sm text-muted-foreground">
        <div className="flex items-center justify-between">
          <span>Households</span>
          <span className="font-medium">Máx. 1</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Transacciones / mes</span>
          <span className="font-medium">Máx. 50</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Exportación</span>
          <span className="text-red-500 font-medium">No disponible</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Alertas avanzadas</span>
          <span className="text-red-500 font-medium">No disponible</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Múltiples carteras</span>
          <span className="text-red-500 font-medium">No disponible</span>
        </div>
      </div>
      <Button size="sm" variant="outline" className="w-full text-xs h-8 mt-1">
        Mejorar a Premium
      </Button>
    </div>
  );
}

export function ProfileForm({ name, email, plan, memberSince, initials, avatarColor, isAdmin }: Props) {
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(name);
  const [displayName, setDisplayName] = useState(name);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [loggingOut, startLogout] = useTransition();
  const [showClientView, setShowClientView] = useState(false);

  function handleSaveName() {
    if (!nameValue.trim()) return;
    setError("");
    startTransition(async () => {
      const result = await updateProfile({ name: nameValue.trim() });
      if (result.error) {
        setError(result.error);
      } else {
        setDisplayName(nameValue.trim());
        setEditingName(false);
      }
    });
  }

  function handleCancelName() {
    setNameValue(displayName);
    setEditingName(false);
    setError("");
  }

  function handleLogout() {
    startLogout(async () => {
      await logout();
    });
  }

  return (
    <div className="space-y-6">
      {/* Avatar */}
      <div className="flex flex-col items-center gap-3 pt-2">
        <div
          className={cn(
            "flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold text-white shadow-sm",
            avatarColor
          )}
        >
          {initials}
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <p className="text-lg font-semibold">{displayName || email.split("@")[0]}</p>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-700 dark:bg-violet-950/40 dark:text-violet-400">
                <ShieldCheck className="h-3 w-3" />
                Admin
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{email}</p>
        </div>
      </div>

      {/* Fields */}
      <div className="space-y-4 rounded-lg border p-4">
        {/* Name */}
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Nombre</p>
          {editingName ? (
            <div className="flex items-center gap-2">
              <Input
                autoFocus
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveName();
                  if (e.key === "Escape") handleCancelName();
                }}
                className="h-9"
              />
              <button
                onClick={handleSaveName}
                disabled={pending}
                className="rounded-md p-1.5 text-green-600 hover:bg-green-50 transition-colors disabled:opacity-50 dark:hover:bg-green-950/30"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                onClick={handleCancelName}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <p className="text-sm">{displayName || <span className="text-muted-foreground italic">Sin nombre</span>}</p>
              <button
                onClick={() => setEditingName(true)}
                className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                title="Editar nombre"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>

        <div className="border-t" />

        {/* Email — read only */}
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Email</p>
          <p className="text-sm">{email}</p>
          <p className="text-xs text-muted-foreground">No editable — gestionado por Supabase Auth</p>
        </div>

        <div className="border-t" />

        {/* Plan */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Plan</p>
            <div className="flex items-center gap-2">
              <PlanBadge plan={isAdmin ? "PREMIUM" : plan} />
              {isAdmin && (
                <span className="text-xs text-muted-foreground">(sin límites)</span>
              )}
            </div>
          </div>
          {isAdmin && (
            <button
              onClick={() => setShowClientView((v) => !v)}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted transition-colors"
            >
              {showClientView ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showClientView ? "Ocultar" : "Ver como cliente"}
            </button>
          )}
          {!isAdmin && plan === "FREE" && (
            <Button size="sm" variant="outline" className="text-xs h-8">
              Mejorar plan
            </Button>
          )}
        </div>

        {/* Client preview (admin only) */}
        {isAdmin && showClientView && (
          <>
            <div className="border-t" />
            <ClientPreview />
          </>
        )}

        <div className="border-t" />

        {/* Member since */}
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Miembro desde</p>
          <p className="text-sm">{memberSince}</p>
        </div>
      </div>

      {/* Logout */}
      <Button
        variant="outline"
        className="w-full gap-2 text-muted-foreground hover:text-red-500 hover:border-red-200 dark:hover:border-red-900"
        onClick={handleLogout}
        disabled={loggingOut}
      >
        <LogOut className="h-4 w-4" />
        {loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
      </Button>
    </div>
  );
}
