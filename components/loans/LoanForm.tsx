"use client";

import { useState } from "react";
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
import { createLoan } from "@/app/actions/loans";

const SELECT = "h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

export function LoanForm() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const result = await createLoan({
      debtor: fd.get("debtor") as string,
      amount: Number(fd.get("amount")),
      currency: fd.get("currency") as string,
      description: fd.get("description") as string || undefined,
      loanDate: fd.get("loanDate") as string,
      dueDate: (fd.get("dueDate") as string) || undefined,
    });
    setPending(false);
    if (result.error) { setError(result.error); return; }
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Nuevo préstamo
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registrar préstamo</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Deudor</Label>
            <Input name="debtor" placeholder="Nombre de quien recibe el préstamo" required />
          </div>
          <div className="space-y-1.5">
            <Label>Monto</Label>
            <div className="flex gap-2">
              <select name="currency" className={`${SELECT} w-28 shrink-0`}>
                <option value="ARS">$ ARS</option>
                <option value="USD">U$S USD</option>
              </select>
              <Input name="amount" type="number" step="0.01" min="0.01" placeholder="0,00" required />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Fecha del préstamo</Label>
            <Input name="loanDate" type="date" defaultValue={new Date().toISOString().split("T")[0]} required />
          </div>
          <div className="space-y-1.5">
            <Label>Vencimiento <span className="text-muted-foreground">(opcional)</span></Label>
            <Input name="dueDate" type="date" />
          </div>
          <div className="space-y-1.5">
            <Label>Descripción <span className="text-muted-foreground">(opcional)</span></Label>
            <Input name="description" placeholder="Ej: para el auto" />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Guardando..." : "Registrar préstamo"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
