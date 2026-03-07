import { createClient } from "@/lib/supabase/server";
import { getExchangeRates } from "@/lib/data/exchange-rates";
import { getTransactions } from "@/lib/data/transactions";
import { getRecurringTransactions } from "@/lib/data/recurring";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { TransactionList } from "@/components/transactions/TransactionList";
import { RecurringForm } from "@/components/transactions/RecurringForm";
import { RecurringList } from "@/components/transactions/RecurringList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function TransactionsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [rates, transactions, recurrings] = await Promise.all([
    getExchangeRates(),
    getTransactions(user.id),
    getRecurringTransactions(user.id),
  ]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Movimientos</h1>
        <div className="flex gap-2">
          <RecurringForm />
          <TransactionForm rates={rates} />
        </div>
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

      {/* Recurring transactions */}
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-base">Recurrentes</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <RecurringList recurrings={recurrings} />
        </CardContent>
      </Card>

      {/* Transaction list with filters */}
      <Card>
        <CardContent className="pt-4">
          <TransactionList transactions={transactions} rates={rates} />
        </CardContent>
      </Card>
    </div>
  );
}
