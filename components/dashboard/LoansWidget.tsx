import { createClient } from "@/lib/supabase/server";
import { getLoansSummary } from "@/lib/data/loans";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HandCoins } from "lucide-react";

export async function LoansWidget() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { byCurrency, activeCount } = await getLoansSummary(user.id);

  if (activeCount === 0) return null;

  const entries = Object.entries(byCurrency);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-medium text-muted-foreground">
          <HandCoins className="h-4 w-4" />
          Préstamos activos
          <span className="ml-auto text-xs font-normal rounded-full bg-muted px-2 py-0.5">
            {activeCount}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {entries.map(([currency, { remaining }]) => {
          const sym = currency === "USD" ? "U$S" : "$";
          return (
            <div key={currency} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Pendiente {currency}</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                {sym} {remaining.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          );
        })}
        <p className="text-xs text-muted-foreground pt-1">
          Ver detalle en Movimientos → Préstamos
        </p>
      </CardContent>
    </Card>
  );
}
