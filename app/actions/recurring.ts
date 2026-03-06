"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { resolveDayRule } from "@/lib/utils/recurring";

const DAY_RULES = [
  "1", "2", "3", "4", "5", "6", "7", "8", "9", "10",
  "11", "12", "13", "14", "15", "16", "17", "18", "19", "20",
  "21", "22", "23", "24", "25", "26", "27", "28",
  "LAST", "SECOND_TO_LAST",
] as const;

const recurringSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.number().positive("El monto debe ser positivo"),
  currency: z.enum(["ARS", "USD"]),
  category: z.string().min(1, "Ingresá la categoría"),
  description: z.string().optional(),
  dayRule: z.enum(DAY_RULES),
});

export async function createRecurring(
  input: unknown
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const parsed = recurringSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  await prisma.recurringTransaction.create({
    data: { userId: user.id, ...parsed.data },
  });

  revalidatePath("/transactions");
  return { success: true };
}

export async function deleteRecurring(
  id: string
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.recurringTransaction.updateMany({
    where: { id, userId: user.id },
    data: { isActive: false },
  });

  revalidatePath("/transactions");
  return { success: true };
}

/** Pre-carga las recurrentes del mes indicado que aún no fueron creadas */
export async function applyRecurringForMonth(
  year: number,
  month: number // 0-indexed
): Promise<{ error?: string; created: number }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado", created: 0 };

  const recurrings = await prisma.recurringTransaction.findMany({
    where: { userId: user.id, isActive: true },
  });

  if (recurrings.length === 0) return { created: 0 };

  // Rango del mes
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0, 23, 59, 59);

  // Verificar qué categorías/montos ya existen este mes (por descripción especial)
  const existing = await prisma.transaction.findMany({
    where: {
      userId: user.id,
      deletedAt: null,
      date: { gte: monthStart, lte: monthEnd },
      description: { startsWith: "[recurrente:" },
    },
    select: { description: true },
  });
  const existingIds = new Set(
    existing.map((t) => t.description?.replace("[recurrente:", "").replace("]", "") ?? "")
  );

  // Obtener o crear cuenta
  async function getOrCreateAccount(currency: "ARS" | "USD") {
    const existing = await prisma.account.findFirst({
      where: { userId: user!.id, currency, deletedAt: null },
      orderBy: { createdAt: "asc" },
    });
    if (existing) return existing;
    return prisma.account.create({
      data: {
        userId: user!.id,
        name: currency === "ARS" ? "Cuenta Principal" : "Cuenta USD",
        type: "CHECKING",
        currency,
        balance: 0,
      },
    });
  }

  let created = 0;
  for (const rec of recurrings) {
    if (existingIds.has(rec.id)) continue;

    const date = resolveDayRule(year, month, rec.dayRule);
    const account = await getOrCreateAccount(rec.currency as "ARS" | "USD");

    await prisma.transaction.create({
      data: {
        userId: user.id,
        accountId: account.id,
        type: rec.type,
        amount: rec.amount,
        currency: rec.currency,
        category: rec.category,
        description: `[recurrente:${rec.id}]${rec.description ? " " + rec.description : ""}`,
        date,
      },
    });
    created++;
  }

  revalidatePath("/transactions");
  revalidatePath("/overview");
  return { created };
}
