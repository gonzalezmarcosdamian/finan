import { createClient } from "@/lib/supabase/server";
import { getMonthlySummary } from "@/lib/data/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown, TrendingUp } from "lucide-react";

export async function MonthlySummaryWidget() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { current, expenseChange } = await getMonthlySummary(user.id);

  const fmt = (n: number) =>
    `$ ${n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium text-muted-foreground">Este mes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4 text-green-500" />
            Ingresos
          </div>
          <span className="font-semibold text-green-600">{fmt(current.income)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingDown className="h-4 w-4 text-red-400" />
            Gastos
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-red-500">{fmt(current.expense)}</span>
            {expenseChange !== null && (
              <span className={`text-xs ${expenseChange > 0 ? "text-red-400" : "text-green-500"}`}>
                {expenseChange > 0 ? "+" : ""}{expenseChange.toFixed(1)}%
              </span>
            )}
          </div>
        </div>
        <div className="border-t pt-2 flex items-center justify-between">
          <span className="text-sm font-medium">Balance</span>
          <span className={`font-bold ${current.income - current.expense >= 0 ? "text-green-600" : "text-red-500"}`}>
            {fmt(current.income - current.expense)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
