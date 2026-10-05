import { createClient } from "@/lib/supabase/server";
import { getMonthlyAverages } from "@/lib/data/dashboard";
import { getExchangeRates } from "@/lib/data/exchange-rates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function Bar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
      <div
        className={`h-full rounded-full ${color}`}
        style={{ width: `${Math.min(Math.max(pct, 0), 100)}%` }}
      />
    </div>
  );
}

function UsdRow({ label, ars, ccl, oficial }: { label: string; ars: number; ccl: number; oficial: number }) {
  const fmtUsd = (n: number) =>
    `U$S ${Math.round(n).toLocaleString("es-AR")}`;
  return (
    <div className="flex items-center justify-between text-xs text-muted-foreground">
      <span>{label}</span>
      <div className="flex items-center gap-3">
        <span title="CCL">{fmtUsd(ars / ccl)} <span className="opacity-60">CCL</span></span>
        <span title="Oficial">{fmtUsd(ars / oficial)} <span className="opacity-60">Ofic.</span></span>
      </div>
    </div>
  );
}

export async function MonthlyAveragesWidget() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ avgIncome, avgExpense, avgSavings, expensePct, savingsPct, monthCount }, rates] =
    await Promise.all([getMonthlyAverages(user.id), getExchangeRates()]);

  if (monthCount === 0) return null;

  const fmt = (n: number) =>
    `$ ${Math.round(n).toLocaleString("es-AR")}`;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium text-muted-foreground">
          Promedios mensuales
          <span className="ml-1.5 text-xs font-normal">({monthCount} meses)</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Ingresos */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Ingresos</span>
            <span className="font-semibold text-green-600">{fmt(avgIncome)}</span>
          </div>
          <Bar pct={100} color="bg-green-500" />
          <UsdRow label="" ars={avgIncome} ccl={rates.ccl} oficial={rates.oficial} />
        </div>

        {/* Egresos */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Egresos</span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${
                  expensePct > 90
                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    : expensePct > 70
                    ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {expensePct.toFixed(0)}%
              </span>
              <span className="font-semibold text-red-500">{fmt(avgExpense)}</span>
            </div>
          </div>
          <Bar pct={expensePct} color="bg-red-400" />
          <UsdRow label="" ars={avgExpense} ccl={rates.ccl} oficial={rates.oficial} />
        </div>

        {/* Ahorro */}
        <div className="space-y-1 border-t pt-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Ahorro neto</span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${
                  savingsPct >= 20
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : savingsPct >= 10
                    ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                }`}
              >
                {savingsPct.toFixed(0)}%
              </span>
              <span
                className={`font-bold ${avgSavings >= 0 ? "text-green-600" : "text-red-500"}`}
              >
                {fmt(avgSavings)}
              </span>
            </div>
          </div>
          <Bar pct={Math.max(savingsPct, 0)} color="bg-emerald-500" />
          {avgSavings !== 0 && (
            <UsdRow label="" ars={avgSavings} ccl={rates.ccl} oficial={rates.oficial} />
          )}
        </div>

        {/* TC reference */}
        <div className="flex items-center gap-3 pt-1 text-[10px] text-muted-foreground/60 border-t">
          <span>TC Oficial: ${Math.round(rates.oficial).toLocaleString("es-AR")}</span>
          <span>·</span>
          <span>CCL: ${Math.round(rates.ccl).toLocaleString("es-AR")}</span>
        </div>
      </CardContent>
    </Card>
  );
}
