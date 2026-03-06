import { createClient } from "@/lib/supabase/server";
import { getAlerts } from "@/lib/data/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Clock } from "lucide-react";

const CURRENCY_SYMBOLS: Record<string, string> = {
  ARS: "$",
  USD: "U$S",
  BTC: "₿",
  ETH: "Ξ",
};

export async function AlertsWidget() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { budgetAlerts, upcomingLiabilities } = await getAlerts(user.id);

  const hasAlerts = budgetAlerts.length > 0 || upcomingLiabilities.length > 0;

  if (!hasAlerts) return null;

  return (
    <Card className="border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/20">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-medium text-orange-700 dark:text-orange-400">
          <AlertTriangle className="h-4 w-4" />
          Alertas
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {budgetAlerts.map((b) => (
          <div key={String(b.id)} className="flex items-start gap-2 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
            <div>
              <span className="font-medium capitalize">{b.category}</span>
              <span className="text-muted-foreground">
                {" "}— {b.percentage.toFixed(0)}% del presupuesto usado
                {" "}({CURRENCY_SYMBOLS[b.currency] ?? b.currency} {Number(b.spent).toLocaleString("es-AR", { minimumFractionDigits: 2 })} / {Number(b.limit).toLocaleString("es-AR", { minimumFractionDigits: 2 })})
              </span>
            </div>
          </div>
        ))}

        {upcomingLiabilities.map((l) => {
          const daysLeft = Math.ceil(
            (new Date(l.dueDate!).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
          );
          return (
            <div key={l.id} className="flex items-start gap-2 text-sm">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <div>
                <span className="font-medium">{l.name}</span>
                <span className="text-muted-foreground">
                  {" "}— vence en {daysLeft} día{daysLeft !== 1 ? "s" : ""}
                  {" "}({CURRENCY_SYMBOLS[l.currency] ?? l.currency} {Number(l.amount).toLocaleString("es-AR", { minimumFractionDigits: 2 })})
                </span>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
