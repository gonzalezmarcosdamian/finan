import { createClient } from "@/lib/supabase/server";
import { getTopCategories } from "@/lib/data/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TopCategoriesChart } from "./TopCategoriesChart";

export async function TopCategoriesWidget() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const categories = await getTopCategories(user.id);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium text-muted-foreground">
          Top gastos del mes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <TopCategoriesChart data={categories} />
      </CardContent>
    </Card>
  );
}
