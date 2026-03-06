import { prisma } from "@/lib/prisma";

export async function getRecurringTransactions(userId: string) {
  return prisma.recurringTransaction.findMany({
    where: { userId, isActive: true },
    orderBy: { createdAt: "asc" },
  });
}

export type RecurringTransaction = Awaited<ReturnType<typeof getRecurringTransactions>>[number];
