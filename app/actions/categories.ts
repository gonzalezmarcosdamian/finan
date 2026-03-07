"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { DEFAULT_CATEGORIES } from "@/lib/data/categories";

const categorySchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  group: z.string().min(1, "Ingresá el grupo"),
  name: z.string().min(1, "Ingresá el nombre"),
  order: z.number().default(0),
});

export async function seedDefaultCategories(): Promise<{ error?: string; count: number }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado", count: 0 };

  const existing = await prisma.category.count({ where: { userId: user.id } });
  if (existing > 0) return { count: 0 };

  await prisma.category.createMany({
    data: DEFAULT_CATEGORIES.map((c) => ({ ...c, userId: user.id })),
    skipDuplicates: true,
  });

  revalidatePath("/settings");
  return { count: DEFAULT_CATEGORIES.length };
}

export async function createCategory(input: unknown): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const exists = await prisma.category.findUnique({
    where: { userId_type_name: { userId: user.id, type: parsed.data.type, name: parsed.data.name } },
  });
  if (exists) {
    if (!exists.isActive) {
      await prisma.category.update({ where: { id: exists.id }, data: { isActive: true, group: parsed.data.group } });
      revalidatePath("/settings");
      return { success: true };
    }
    return { error: "Ya existe esa categoría" };
  }

  await prisma.category.create({ data: { userId: user.id, ...parsed.data } });
  revalidatePath("/settings");
  return { success: true };
}

export async function deleteCategory(id: string): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.category.updateMany({
    where: { id, userId: user.id },
    data: { isActive: false },
  });

  revalidatePath("/settings");
  return { success: true };
}

export async function updateCategoryGroup(id: string, group: string): Promise<{ error?: string }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.category.updateMany({ where: { id, userId: user.id }, data: { group } });
  revalidatePath("/settings");
  return {};
}
