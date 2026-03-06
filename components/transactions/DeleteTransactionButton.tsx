"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteTransaction } from "@/app/actions/transactions";

export function DeleteTransactionButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!confirm("¿Eliminar esta transacción?")) return;
    startTransition(() => {
      deleteTransaction(id);
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className="text-muted-foreground opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100 disabled:opacity-50"
      aria-label="Eliminar"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
