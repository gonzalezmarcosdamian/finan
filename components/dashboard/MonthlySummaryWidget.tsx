import { createClient } from "@/lib/supabase/server";
import { getMonthlySummary } from "@/lib/data/dashboard";
import { MonthlySummaryCard } from "./MonthlySummaryCard";

export async function MonthlySummaryWidget() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { current, rolling30 } = await getMonthlySummary(user.id);

  return (
    <MonthlySummaryCard
      current={current}
      rolling30={rolling30}
    />
  );
}
