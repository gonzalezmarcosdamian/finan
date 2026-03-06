import { createClient } from "@/lib/supabase/server";
import { getExchangeRates } from "@/lib/data/exchange-rates";
import { getTransactions } from "@/lib/data/transactions";
import { getRecurringTransactions } from "@/lib/data/recurring";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { DeleteTransactionButton } from "@/components/transactions/DeleteTransactionButton";
import { EditTransactionButton } from "@/components/transactions/EditTransactionButton";
import { RecurringForm } from "@/components/transactions/RecurringForm";
import { RecurringList } from "@/components/transactions/RecurringList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, CATEGORY_NORMALIZE } from "@/lib/constants/categories";

const CURRENCY_SYMBOL: Record<string, string> = { ARS: "$", USD: "U$S" };

// Build display label map from constants (value → label)
const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(
  ALL_CATEGORIES.map((c) => [c.value, c.label])
);

function getCategoryLabel(raw: string): string {
  const normalized = CATEGORY_NORMALIZE[raw] ?? raw;
  return CATEGORY_LABEL[normalized] ?? normalized;
}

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

  const totalExpense = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalIncome = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + Number(t.amount), 0);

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

      {/* Monthly summary (mixed currencies, informational) */}
      {transactions.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="pt-4 pb-3">
              <p className="text-xs text-muted-foreground">Egresos (total)</p>
              <p className="text-lg font-bold text-red-500">
                ${totalExpense.toLocaleString("es-AR", { minimumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-3">
              <p className="text-xs text-muted-foreground">Ingresos (total)</p>
              <p className="text-lg font-bold text-green-600">
                ${totalIncome.toLocaleString("es-AR", { minimumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recurring transactions */}
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-base">Recurrentes</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <RecurringList recurrings={recurrings} />
        </CardContent>
      </Card>

      {/* Transaction list */}
      <Card>
        <CardContent className="pt-4">
          {transactions.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">
              Sin transacciones. ¡Agregá tu primera!
            </p>
          ) : (
            <ul className="divide-y">
              {transactions.map((tx) => {
                const symbol = CURRENCY_SYMBOL[tx.currency] ?? tx.currency;
                const amount = Number(tx.amount);
                const isIncome = tx.type === "INCOME";
                const date = new Date(tx.date).toLocaleDateString("es-AR", {
                  day: "2-digit",
                  month: "short",
                });
                const conversion =
                  tx.currency === "ARS"
                    ? `≈ U$S ${(amount / rates.oficial).toLocaleString("es-AR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}`
                    : `≈ $ ${(amount * rates.oficial).toLocaleString("es-AR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}`;

                return (
                  <li
                    key={tx.id}
                    className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        isIncome ? "bg-green-100 dark:bg-green-950/40" : "bg-red-100 dark:bg-red-950/40"
                      }`}
                    >
                      {isIncome ? (
                        <ArrowUpCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <ArrowDownCircle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">
                        {getCategoryLabel(tx.category)}
                      </p>
                      {tx.description && (
                        <p className="truncate text-xs text-muted-foreground">
                          {tx.description}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-semibold ${
                          isIncome ? "text-green-600" : "text-red-500"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {symbol}{" "}
                        {amount.toLocaleString("es-AR", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                      <p className="text-xs text-muted-foreground">{conversion}</p>
                      <p className="text-xs text-muted-foreground">{date}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      <EditTransactionButton
                        id={tx.id}
                        defaultValues={{
                          type: tx.type,
                          amount: Number(tx.amount),
                          currency: tx.currency as "ARS" | "USD",
                          category: tx.category,
                          description: tx.description ?? undefined,
                          date: new Date(tx.date).toISOString().split("T")[0],
                        }}
                      />
                      <DeleteTransactionButton id={tx.id} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
