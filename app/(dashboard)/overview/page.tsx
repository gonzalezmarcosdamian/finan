import { Suspense } from "react";
import { NetWorthWidget } from "@/components/dashboard/NetWorthWidget";
import { MonthlySummaryWidget } from "@/components/dashboard/MonthlySummaryWidget";
import { TopCategoriesWidget } from "@/components/dashboard/TopCategoriesWidget";
import { RecentTransactionsWidget } from "@/components/dashboard/RecentTransactionsWidget";
import { AlertsWidget } from "@/components/dashboard/AlertsWidget";
import { Skeleton } from "@/components/ui/skeleton";

function CardSkeleton({ h = "h-32" }: { h?: string }) {
  return <Skeleton className={`${h} w-full rounded-lg`} />;
}

export default function OverviewPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Inicio</h1>

      <Suspense fallback={null}>
        <AlertsWidget />
      </Suspense>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Suspense fallback={<CardSkeleton h="h-36" />}>
          <NetWorthWidget />
        </Suspense>
        <Suspense fallback={<CardSkeleton h="h-36" />}>
          <MonthlySummaryWidget />
        </Suspense>
      </div>

      <Suspense fallback={<CardSkeleton h="h-52" />}>
        <TopCategoriesWidget />
      </Suspense>

      <Suspense fallback={<CardSkeleton h="h-64" />}>
        <RecentTransactionsWidget />
      </Suspense>
    </div>
  );
}
