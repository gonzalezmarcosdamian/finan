import { prisma } from "@/lib/prisma";

export type LoanWithRepayments = Awaited<ReturnType<typeof getLoans>>[number];

export async function getLoans(userId: string) {
  return prisma.loan.findMany({
    where: { userId, deletedAt: null },
    include: { repayments: { orderBy: { date: "asc" } } },
    orderBy: { loanDate: "desc" },
  });
}

export async function getLoansSummary(userId: string) {
  const loans = await prisma.loan.findMany({
    where: { userId, deletedAt: null, status: "ACTIVE" },
    include: { repayments: true },
  });

  const byCurrency: Record<string, { total: number; remaining: number; count: number }> = {};

  for (const loan of loans) {
    const c = loan.currency;
    if (!byCurrency[c]) byCurrency[c] = { total: 0, remaining: 0, count: 0 };
    const repaid = loan.repayments.reduce((s, r) => s + Number(r.amount), 0);
    byCurrency[c].total += Number(loan.amount);
    byCurrency[c].remaining += Math.max(0, Number(loan.amount) - repaid);
    byCurrency[c].count++;
  }

  return { byCurrency, activeCount: loans.length };
}
