import { prisma } from "@/lib/prisma";

export type HoldingWithLatest = Awaited<ReturnType<typeof getHoldings>>[number];
export type ChartPoint = { date: string; total: number };

export async function getHoldings(userId: string) {
  const [holdings, firstSnapshots] = await Promise.all([
    prisma.holding.findMany({
      where: { userId, isActive: true },
      orderBy: { createdAt: "asc" },
      include: {
        snapshots: {
          orderBy: { date: "desc" },
        },
      },
    }),
    prisma.holdingSnapshot.findMany({
      where: { userId, holding: { isActive: true } },
      orderBy: { date: "asc" },
      distinct: ["holdingId"],
      select: { holdingId: true, balance: true, date: true },
    }),
  ]);

  const firstMap = new Map(firstSnapshots.map((s) => [s.holdingId, s]));
  return holdings.map((h) => ({
    ...h,
    firstSnapshot: firstMap.get(h.id) ?? null,
  }));
}

export async function getHoldingHistory(holdingId: string, userId: string) {
  return prisma.holdingSnapshot.findMany({
    where: { holdingId, userId },
    orderBy: { date: "asc" },
    select: { date: true, balance: true },
  });
}

export async function getPortfolioChartData(
  userId: string
): Promise<{ ars: ChartPoint[]; usd: ChartPoint[]; staleCount: number }> {
  const snapshots = await prisma.holdingSnapshot.findMany({
    where: { userId, holding: { isActive: true } },
    orderBy: { date: "asc" },
    include: { holding: { select: { id: true, currency: true } } },
  });

  if (snapshots.length === 0) return { ars: [], usd: [], staleCount: 0 };

  // Group snapshots by holdingId (already sorted asc)
  type SnapEntry = { dateStr: string; balance: number; currency: string };
  const byHolding = new Map<string, SnapEntry[]>();
  for (const snap of snapshots) {
    const key = snap.holding.id;
    const entry: SnapEntry = {
      dateStr: new Date(snap.date).toISOString().split("T")[0],
      balance: Number(snap.balance),
      currency: snap.holding.currency,
    };
    if (!byHolding.has(key)) byHolding.set(key, []);
    byHolding.get(key)!.push(entry);
  }

  // All unique dates sorted
  const allDates = Array.from(
    new Set(snapshots.map((s) => new Date(s.date).toISOString().split("T")[0]))
  ).sort();

  const arsMap = new Map<string, number>();
  const usdMap = new Map<string, number>();

  for (const dateStr of allDates) {
    let arsTotal = 0;
    let usdTotal = 0;

    for (const snaps of Array.from(byHolding.values())) {
      // Last known snapshot on or before this date (carry-forward)
      let last: SnapEntry | null = null;
      for (const s of snaps) {
        if (s.dateStr <= dateStr) last = s;
        else break;
      }
      if (!last) continue;
      if (last.currency === "ARS") arsTotal += last.balance;
      else usdTotal += last.balance;
    }

    if (arsTotal > 0) arsMap.set(dateStr, arsTotal);
    if (usdTotal > 0) usdMap.set(dateStr, usdTotal);
  }

  // Stale count: holdings whose latest snapshot is before the global latest date
  const latestDate = allDates[allDates.length - 1];
  let staleCount = 0;
  for (const snaps of Array.from(byHolding.values())) {
    const lastDate = snaps[snaps.length - 1].dateStr;
    if (lastDate < latestDate) staleCount++;
  }

  const toPoints = (map: Map<string, number>): ChartPoint[] =>
    Array.from(map.entries()).map(([date, total]) => ({ date, total }));

  return { ars: toPoints(arsMap), usd: toPoints(usdMap), staleCount };
}
