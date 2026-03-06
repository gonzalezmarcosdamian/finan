import { prisma } from "@/lib/prisma";

export async function getTransactions(userId: string) {
  return prisma.transaction.findMany({
    where: { userId, deletedAt: null },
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
