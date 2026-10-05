import { Suspense } from "react";
import { NetWorthWidget } from "@/components/dashboard/NetWorthWidget";
import { MonthlySummaryWidget } from "@/components/dashboard/MonthlySummaryWidget";
import { TopCategoriesWidget } from "@/components/dashboard/TopCategoriesWidget";
import { RecentTransactionsWidget } from "@/components/dashboard/RecentTransactionsWidget";
import { AlertsWidget } from "@/components/dashboard/AlertsWidget";
import { DashboardFilters } from "@/components/dashboard/DashboardFilters";
import { HoldingsSummaryWidget } from "@/components/dashboard/HoldingsSummaryWidget";
import { MonthlyAveragesWidget } from "@/components/dashboard/MonthlyAveragesWidget";
import { SpendingChartWidget } from "@/components/dashboard/SpendingChartWidget";
import { LoansWidget } from "@/components/dashboard/LoansWidget";
import { Skeleton } from "@/components/ui/skeleton";

function CardSkeleton({ h = "h-32" }: { h?: string }) {
  return <Skeleton className={`${h} w-full rounded-lg`} />;
}

function defaultFrom() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 1);
  return d.toISOString().split("T")[0];
}

function defaultTo() {
  return new Date().toISOString().split("T")[0];
}

interface Props {
  searchParams: { from?: string; to?: string; chart?: string };
}

export default function OverviewPage({ searchParams }: Props) {
  const from = searchParams.from ?? defaultFrom();
  const to = searchParams.to ?? defaultTo();
  const chartType = searchParams.chart === "line" ? "line" : "bar";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Inicio</h1>

      <Suspense fallback={null}>
        <AlertsWidget />
      </Suspense>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Suspense fallback={<CardSkeleton h="h-36" />}>
          <MonthlySummaryWidget />
        </Suspense>
        <Suspense fallback={<CardSkeleton h="h-36" />}>
          <HoldingsSummaryWidget />
        </Suspense>
      </div>

      <Suspense fallback={null}>
        <LoansWidget />
      </Suspense>

      <Suspense fallback={<CardSkeleton h="h-44" />}>
        <MonthlyAveragesWidget />
      </Suspense>

      {/* Date filters */}
      <DashboardFilters />

      {/* Spending chart */}
      <Suspense fallback={<CardSkeleton h="h-64" />}>
        <SpendingChartWidget from={from} to={to} chartType={chartType} />
      </Suspense>

      <Suspense fallback={<CardSkeleton h="h-52" />}>
        <TopCategoriesWidget />
      </Suspense>

      <Suspense fallback={<CardSkeleton h="h-64" />}>
        <RecentTransactionsWidget />
      </Suspense>
    </div>
  );
}
