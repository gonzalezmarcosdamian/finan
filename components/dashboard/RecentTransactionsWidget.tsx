import { createClient } from "@/lib/supabase/server";
import { getRecentTransactions } from "@/lib/data/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDownCircle, ArrowUpCircle, ShoppingCart, Home, Car, Coffee, Zap, MoreHorizontal } from "lucide-react";

const CURRENCY_SYMBOLS: Record<string, string> = {
  ARS: "$",
  USD: "U$S",
  BTC: "₿",
  ETH: "Ξ",
};

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  vivienda: Home,
  alquiler: Home,
  transporte: Car,
  auto: Car,
  comida: Coffee,
  restaurante: Coffee,
  supermercado: ShoppingCart,
  servicios: Zap,
  electricidad: Zap,
};

function getCategoryIcon(category: string): React.ElementType {
  const key = category.toLowerCase();
  for (const [k, Icon] of Object.entries(CATEGORY_ICONS)) {
    if (key.includes(k)) return Icon;
  }
  return MoreHorizontal;
}

export async function RecentTransactionsWidget() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const transactions = await getRecentTransactions(user.id);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium text-muted-foreground">
          Últimas transacciones
        </CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin transacciones registradas aún.</p>
        ) : (
          <ul className="space-y-3">
            {transactions.map((tx) => {
              const Icon = getCategoryIcon(tx.category);
              const symbol = CURRENCY_SYMBOLS[tx.currency] ?? tx.currency;
              const amount = Number(tx.amount);
              const isIncome = tx.type === "INCOME";
              const date = new Date(tx.date).toLocaleDateString("es-AR", {
                day: "2-digit",
                month: "short",
              });

              return (
                <li key={tx.id} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium capitalize">{tx.category}</p>
                    {tx.description && (
                      <p className="truncate text-xs text-muted-foreground">{tx.description}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className={`flex items-center gap-1 text-sm font-semibold ${isIncome ? "text-green-600" : "text-red-500"}`}>
                      {isIncome
                        ? <ArrowUpCircle className="h-3.5 w-3.5" />
                        : <ArrowDownCircle className="h-3.5 w-3.5" />}
                      {symbol} {amount.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <p className="text-xs text-muted-foreground">{date}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
