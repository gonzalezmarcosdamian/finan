import { prisma } from "@/lib/prisma";

export async function getTransactions(userId: string) {
  return prisma.transaction.findMany({
    where: { userId, deletedAt: null, status: "CONFIRMED" },
    orderBy: { date: "desc" },
    take: 100,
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

export async function getPendingTransactions(userId: string) {
  // Only show PENDING transactions whose date is today or future.
  // Past PENDING (incorrectly created from old logic) are ignored automatically.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return prisma.transaction.findMany({
    where: { userId, deletedAt: null, status: "PENDING", date: { gte: today } },
    orderBy: { date: "asc" },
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
