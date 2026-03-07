"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(data: {
  name: string;
}): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const name = data.name.trim();
  if (!name) return { error: "El nombre no puede estar vacío" };

  const { error } = await supabase.auth.updateUser({
    data: { name },
  });

  if (error) return { error: error.message };

  revalidatePath("/profile");
  return { success: true };
}
