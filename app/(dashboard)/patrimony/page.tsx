import { createClient } from "@/lib/supabase/server";
import { getExchangeRates } from "@/lib/data/exchange-rates";
import { getHoldings, getPortfolioChartData } from "@/lib/data/holdings";
import { getBrokers } from "@/lib/data/holding-catalog";
import { HoldingForm } from "@/components/holdings/HoldingForm";
import { HoldingsList } from "@/components/holdings/HoldingsList";
import { PortfolioChart } from "@/components/holdings/PortfolioChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default async function PatrimonyPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [rates, holdings, chartData, brokers] = await Promise.all([
    getExchangeRates(),
    getHoldings(user.id),
    getPortfolioChartData(user.id),
    getBrokers(user.id),
  ]);

  const { staleCount } = chartData;

  let totalARS = 0;
  let totalUSD = 0;
  for (const h of holdings) {
    const bal = h.snapshots[0] ? Number(h.snapshots[0].balance) : 0;
    if (h.currency === "ARS") totalARS += bal;
    else totalUSD += bal;
  }
  const totalUSDEquiv = totalUSD + totalARS / rates.ccl;

  // Latest global snapshot date (to detect stale holdings)
  const latestDate = holdings.reduce((max, h) => {
    const d = h.snapshots[0]?.date;
    if (!d) return max;
    const ds = new Date(d).toISOString().split("T")[0];
    return ds > max ? ds : max;
  }, "");

  // Sort: stale holdings first (most outdated at top), then by USD value desc
  const sortedHoldings = [...holdings].sort((a, b) => {
    const dateA = a.snapshots[0]
      ? new Date(a.snapshots[0].date).toISOString().split("T")[0]
      : "";
    const dateB = b.snapshots[0]
      ? new Date(b.snapshots[0].date).toISOString().split("T")[0]
      : "";
    const staleA = dateA < latestDate;
    const staleB = dateB < latestDate;

    if (staleA && !staleB) return -1;
    if (!staleA && staleB) return 1;
    if (staleA && staleB) return dateA < dateB ? -1 : dateA > dateB ? 1 : 0;

    // Both current: sort by USD value desc
    const balA = a.snapshots[0] ? Number(a.snapshots[0].balance) : 0;
    const balB = b.snapshots[0] ? Number(b.snapshots[0].balance) : 0;
    const usdA = a.currency === "USD" ? balA : balA / rates.ccl;
    const usdB = b.currency === "USD" ? balB : balB / rates.ccl;
    return usdB - usdA;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Tenencias</h1>
        <HoldingForm brokers={brokers} />
      </div>

      {/* Exchange rate banner */}
      <div className="flex gap-4 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
        <span>
          TC Oficial:{" "}
          <strong className="text-foreground">
            ${rates.oficial.toLocaleString("es-AR")}
          </strong>
        </span>
        <span>·</span>
        <span>
          CCL:{" "}
          <strong className="text-foreground">
            ${rates.ccl.toLocaleString("es-AR")}
          </strong>
        </span>
      </div>

      {/* Stale holdings warning */}
      {staleCount > 0 && (
        <div className="flex items-center gap-2 rounded-md border border-yellow-300 bg-yellow-50 px-3 py-2 text-xs text-yellow-800 dark:border-yellow-800 dark:bg-yellow-950/30 dark:text-yellow-400">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>
            {staleCount} {staleCount === 1 ? "tenencia sin" : "tenencias sin"} actualizar a la fecha más reciente — el gráfico usa el último valor conocido.
          </span>
        </div>
      )}

      {holdings.length > 0 && (
        <>
          {/* Summary totals */}
          <div className="grid grid-cols-3 gap-2">
            <Card>
              <CardContent className="px-3 pt-3 pb-2">
                <p className="text-xs text-muted-foreground">ARS</p>
                <p className="text-sm font-bold">
                  ${" "}
                  {totalARS.toLocaleString("es-AR", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                  })}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="px-3 pt-3 pb-2">
                <p className="text-xs text-muted-foreground">USD</p>
                <p className="text-sm font-bold">
                  U$S{" "}
                  {totalUSD.toLocaleString("es-AR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="px-3 pt-3 pb-2">
                <p className="text-xs text-muted-foreground">Total USD</p>
                <p className="text-sm font-bold text-emerald-600">
                  U$S{" "}
                  {totalUSDEquiv.toLocaleString("es-AR", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                  })}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          {(chartData.ars.length >= 2 || chartData.usd.length >= 2) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {chartData.ars.length >= 2 && (
                <Card>
                  <CardHeader className="pb-0 pt-3 px-4">
                    <CardTitle className="text-xs font-medium text-muted-foreground">
                      Evolución ARS
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-2 pb-2">
                    <PortfolioChart data={chartData.ars} currency="ARS" />
                  </CardContent>
                </Card>
              )}
              {chartData.usd.length >= 2 && (
                <Card>
                  <CardHeader className="pb-0 pt-3 px-4">
                    <CardTitle className="text-xs font-medium text-muted-foreground">
                      Evolución USD
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-2 pb-2">
                    <PortfolioChart data={chartData.usd} currency="USD" />
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </>
      )}

      {/* Holdings list */}
      {holdings.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Sin tenencias registradas.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Creá tu primera tenencia con el botón de arriba.
          </p>
        </div>
      ) : (
        <HoldingsList holdings={sortedHoldings} rates={rates} latestDate={latestDate} />
      )}
    </div>
  );
}
