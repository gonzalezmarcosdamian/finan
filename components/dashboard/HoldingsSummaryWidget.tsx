import { createClient } from "@/lib/supabase/server";
import { getHoldings } from "@/lib/data/holdings";
import { getExchangeRates } from "@/lib/data/exchange-rates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export async function HoldingsSummaryWidget() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [holdings, rates] = await Promise.all([
    getHoldings(user.id),
    getExchangeRates(),
  ]);

  if (holdings.length === 0) return null;

  let totalARS = 0;
  let totalUSD = 0;

  for (const h of holdings) {
    const bal = h.snapshots[0] ? Number(h.snapshots[0].balance) : 0;
    if (h.currency === "ARS") totalARS += bal;
    else totalUSD += bal;
  }

  const totalUSDEquiv = totalUSD + totalARS / rates.ccl;

  const fmtARS = (n: number) =>
    `$ ${n.toLocaleString("es-AR", { maximumFractionDigits: 0 })}`;
  const fmtUSD = (n: number) =>
    `U$S ${n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium text-muted-foreground">
            Tenencias
          </CardTitle>
          <Link
            href="/patrimony"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            Ver todo <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">ARS</span>
          <span className="text-sm font-semibold">{fmtARS(totalARS)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">USD</span>
          <span className="text-sm font-semibold">{fmtUSD(totalUSD)}</span>
        </div>
        <div className="border-t pt-2 flex items-center justify-between">
          <span className="text-sm font-medium">Total USD equiv</span>
          <span className="text-sm font-bold text-emerald-600">
            {fmtUSD(totalUSDEquiv)}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          {holdings.length} tenencia{holdings.length !== 1 ? "s" : ""} · CCL ${rates.ccl.toLocaleString("es-AR")}
        </p>
      </CardContent>
    </Card>
  );
}
