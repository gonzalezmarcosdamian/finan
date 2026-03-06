import { prisma } from "@/lib/prisma";

export async function getInvestments(userId: string) {
  return prisma.investment.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}
