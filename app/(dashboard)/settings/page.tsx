import { createClient } from "@/lib/supabase/server";
import { getCategories } from "@/lib/data/categories";
import { getBrokers } from "@/lib/data/holding-catalog";
import { SettingsTabs } from "@/components/settings/SettingsTabs";

export default async function SettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [categories, brokers] = await Promise.all([
    getCategories(user.id),
    getBrokers(user.id),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Ajustes</h1>
      <SettingsTabs categories={categories} brokers={brokers} />
    </div>
  );
}
