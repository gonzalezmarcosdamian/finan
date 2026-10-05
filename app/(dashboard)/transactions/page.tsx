import { createClient } from "@/lib/supabase/server";
import { getExchangeRates } from "@/lib/data/exchange-rates";
import { getTransactions, getPendingTransactions } from "@/lib/data/transactions";
import { getRecurringTransactions } from "@/lib/data/recurring";
import { getCategories, buildFormCategories } from "@/lib/data/categories";
import { getLoans } from "@/lib/data/loans";
import { seedDefaultCategories } from "@/app/actions/categories";
import { applyRecurringForMonth } from "@/app/actions/recurring";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { TransactionList } from "@/components/transactions/TransactionList";
import { TransactionMetrics } from "@/components/transactions/TransactionMetrics";
import { PendingTransactions } from "@/components/transactions/PendingTransactions";
import { RecurringForm } from "@/components/transactions/RecurringForm";
import { RecurringList } from "@/components/transactions/RecurringList";
import { LoansList } from "@/components/loans/LoansList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function TransactionsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // Auto-apply recurring for NEXT month (creates PENDING when due date arrives)
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  await applyRecurringForMonth(next.getFullYear(), next.getMonth());

  const [rates, transactions, pending, recurrings, categoryRows, loans] = await Promise.all([
    getExchangeRates(),
    getTransactions(user.id),
    getPendingTransactions(user.id),
    getRecurringTransactions(user.id),
    getCategories(user.id),
    getLoans(user.id),
  ]);

  // Auto-seed default categories on first use
  if (categoryRows.length === 0) {
    await seedDefaultCategories();
  }

  const formCategories = buildFormCategories(categoryRows);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Movimientos</h1>
        <div className="flex gap-2">
          <RecurringForm />
          <TransactionForm rates={rates} categories={formCategories} />
        </div>
      </div>

      {/* Month metrics */}
      <TransactionMetrics transactions={transactions} />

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

      {/* Pending (recurring awaiting confirmation) */}
      <PendingTransactions transactions={pending} />

      {/* Loans */}
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-base">Préstamos</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <LoansList loans={loans} />
        </CardContent>
      </Card>

      {/* Recurring config */}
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
          <TransactionList transactions={transactions} rates={rates} categories={formCategories} />
        </CardContent>
      </Card>
    </div>
  );
}
