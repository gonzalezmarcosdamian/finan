import { prisma } from "@/lib/prisma";
import { Currency } from "@/types";

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfPrevMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() - 1, 1);
}

function endOfPrevMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 0, 23, 59, 59, 999);
}

export async function getNetWorth(userId: string) {
  const [assets, liabilities] = await Promise.all([
    prisma.asset.findMany({ where: { userId } }),
    prisma.liability.findMany({ where: { userId } }),
  ]);

  const totals: Record<Currency, { assets: number; liabilities: number }> = {
    ARS: { assets: 0, liabilities: 0 },
    USD: { assets: 0, liabilities: 0 },
    BTC: { assets: 0, liabilities: 0 },
    ETH: { assets: 0, liabilities: 0 },
  };

  for (const a of assets) {
    totals[a.currency as Currency].assets += Number(a.value);
  }
  for (const l of liabilities) {
    totals[l.currency as Currency].liabilities += Number(l.amount);
  }

  return Object.entries(totals).map(([currency, { assets, liabilities }]) => ({
    currency: currency as Currency,
    assets,
    liabilities,
    net: assets - liabilities,
  }));
}

export async function getMonthlySummary(userId: string) {
  const now = new Date();
  const thisMonthStart = startOfMonth(now);
  const prevMonthStart = startOfPrevMonth(now);
  const prevMonthEnd = endOfPrevMonth(now);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [thisMonth, prevMonth, last30] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId, deletedAt: null, status: "CONFIRMED", date: { gte: thisMonthStart } },
    }),
    prisma.transaction.findMany({
      where: {
        userId,
        deletedAt: null,
        status: "CONFIRMED",
        date: { gte: prevMonthStart, lte: prevMonthEnd },
      },
    }),
    prisma.transaction.findMany({
      where: { userId, deletedAt: null, status: "CONFIRMED", date: { gte: thirtyDaysAgo } },
    }),
  ]);

  function summarize(txs: typeof thisMonth) {
    return txs.reduce(
      (acc, tx) => {
        const amount = Number(tx.amount);
        if (tx.type === "INCOME") acc.income += amount;
        else acc.expense += amount;
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }

  const current = summarize(thisMonth);
  const previous = summarize(prevMonth);
  const rolling30 = summarize(last30);

  const expenseChange =
    previous.expense === 0
      ? null
      : ((current.expense - previous.expense) / previous.expense) * 100;

  return { current, previous, expenseChange, rolling30 };
}

export async function getTopCategories(userId: string) {
  const now = new Date();
  const monthStart = startOfMonth(now);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      type: "EXPENSE",
      deletedAt: null,
      status: "CONFIRMED",
      date: { gte: monthStart },
    },
    select: { category: true, amount: true },
  });

  const byCategory: Record<string, number> = {};
  for (const tx of transactions) {
    byCategory[tx.category] = (byCategory[tx.category] ?? 0) + Number(tx.amount);
  }

  return Object.entries(byCategory)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);
}

export async function getMonthlyData(userId: string, from: Date, to: Date) {
  const transactions = await prisma.transaction.findMany({
    where: { userId, deletedAt: null, status: "CONFIRMED", date: { gte: from, lte: to } },
    select: { type: true, amount: true, date: true },
    orderBy: { date: "asc" },
  });

  const byMonth: Record<string, { income: number; expense: number }> = {};
  for (const tx of transactions) {
    const key = tx.date.toISOString().slice(0, 7);
    if (!byMonth[key]) byMonth[key] = { income: 0, expense: 0 };
    if (tx.type === "INCOME") byMonth[key].income += Number(tx.amount);
    else byMonth[key].expense += Number(tx.amount);
  }

  return Object.entries(byMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, { income, expense }]) => ({
      month,
      label: new Date(month + "-02").toLocaleDateString("es-AR", {
        month: "short",
        year: "2-digit",
      }),
      income,
      expense,
      balance: income - expense,
    }));
}

export async function getMonthlyAverages(userId: string) {
  // Fetch all ARS confirmed transactions (main currency for personal finance)
  const transactions = await prisma.transaction.findMany({
    where: { userId, deletedAt: null, status: "CONFIRMED", currency: "ARS" },
    select: { type: true, amount: true, date: true },
    orderBy: { date: "asc" },
  });

  if (transactions.length === 0) {
    return { avgIncome: 0, avgExpense: 0, avgSavings: 0, expensePct: 0, savingsPct: 0, monthCount: 0 };
  }

  // Group by year-month
  const byMonth: Record<string, { income: number; expense: number }> = {};
  for (const tx of transactions) {
    const key = tx.date.toISOString().slice(0, 7);
    if (!byMonth[key]) byMonth[key] = { income: 0, expense: 0 };
    const amount = Number(tx.amount);
    if (tx.type === "INCOME") byMonth[key].income += amount;
    else byMonth[key].expense += amount;
  }

  const months = Object.values(byMonth);
  const monthCount = months.length;
  const avgIncome = months.reduce((s, m) => s + m.income, 0) / monthCount;
  const avgExpense = months.reduce((s, m) => s + m.expense, 0) / monthCount;
  const avgSavings = avgIncome - avgExpense;
  const expensePct = avgIncome > 0 ? (avgExpense / avgIncome) * 100 : 0;
  const savingsPct = avgIncome > 0 ? (avgSavings / avgIncome) * 100 : 0;

  return { avgIncome, avgExpense, avgSavings, expensePct, savingsPct, monthCount };
}

export async function getRecentTransactions(userId: string) {
  return prisma.transaction.findMany({
    where: { userId, deletedAt: null },
    orderBy: { date: "desc" },
    take: 5,
    select: {
      id: true,
      amount: true,
      currency: true,
      category: true,
      description: true,
      date: true,
      type: true,
    },
  });
}

export async function getAlerts(userId: string) {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [budgets, upcomingLiabilities, transactions] = await Promise.all([
    prisma.budget.findMany({ where: { userId } }),
    prisma.liability.findMany({
      where: {
        userId,
        dueDate: { gte: now, lte: sevenDaysFromNow },
      },
    }),
    prisma.transaction.findMany({
      where: { userId, type: "EXPENSE", deletedAt: null, date: { gte: monthStart } },
      select: { category: true, amount: true },
    }),
  ]);

  const spendByCategory: Record<string, number> = {};
  for (const tx of transactions) {
    spendByCategory[tx.category] = (spendByCategory[tx.category] ?? 0) + Number(tx.amount);
  }

  const budgetAlerts = budgets
    .map((b) => {
      const spent = spendByCategory[b.category] ?? 0;
      const percentage = Number(b.limit) === 0 ? 0 : (spent / Number(b.limit)) * 100;
      return { ...b, spent, percentage };
    })
    .filter((b) => b.percentage >= 80);

  return { budgetAlerts, upcomingLiabilities };
}
