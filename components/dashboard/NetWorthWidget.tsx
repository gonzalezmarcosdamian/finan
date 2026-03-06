import { createClient } from "@/lib/supabase/server";
import { getNetWorth } from "@/lib/data/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CURRENCY_SYMBOLS: Record<string, string> = {
  ARS: "$",
  USD: "U$S",
  BTC: "₿",
  ETH: "Ξ",
};

function formatAmount(amount: number, currency: string): string {
  const symbol = CURRENCY_SYMBOLS[currency] ?? currency;
  if (currency === "BTC" || currency === "ETH") {
    return `${symbol} ${amount.toFixed(8)}`;
  }
  return `${symbol} ${amount.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export async function NetWorthWidget() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const rows = await getNetWorth(user.id);
  const hasData = rows.some((r) => r.assets > 0 || r.liabilities > 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium text-muted-foreground">Patrimonio Neto</CardTitle>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <p className="text-sm text-muted-foreground">Sin activos ni pasivos cargados aún.</p>
        ) : (
          <div className="space-y-3">
            {rows
              .filter((r) => r.assets > 0 || r.liabilities > 0)
              .map((r) => (
                <div key={r.currency} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-10 rounded bg-muted px-1.5 py-0.5 text-center text-xs font-mono font-semibold">
                      {r.currency}
                    </span>
                    <div className="text-xs text-muted-foreground">
                      <span className="text-green-600">↑ {formatAmount(r.assets, r.currency)}</span>
                      {r.liabilities > 0 && (
                        <span className="ml-2 text-red-500">↓ {formatAmount(r.liabilities, r.currency)}</span>
                      )}
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${r.net >= 0 ? "text-green-600" : "text-red-500"}`}>
                    {r.net >= 0 ? "+" : ""}{formatAmount(r.net, r.currency)}
                  </span>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
