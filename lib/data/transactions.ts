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
  return prisma.transaction.findMany({
    where: { userId, deletedAt: null, status: "PENDING" },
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
