import { createClient } from "@/lib/supabase/server";
import { getMonthlyData } from "@/lib/data/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SpendingChart } from "./SpendingChart";

interface Props {
  from: string;
  to: string;
  chartType: "bar" | "line";
}

export async function SpendingChartWidget({ from, to, chartType }: Props) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const fromDate = new Date(from + "T00:00:00");
  const toDate = new Date(to + "T23:59:59");
  const data = await getMonthlyData(user.id, fromDate, toDate);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium text-muted-foreground">
          Ingresos vs Gastos
        </CardTitle>
      </CardHeader>
      <CardContent className="px-2 pb-3">
        <SpendingChart data={data} chartType={chartType} />
      </CardContent>
    </Card>
  );
}
