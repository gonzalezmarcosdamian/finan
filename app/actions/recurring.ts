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

/** Auto-genera como PENDING las recurrentes del mes indicado cuya fecha ya llegó */
export async function applyRecurringForMonth(
  year: number,
  month: number // 0-indexed
): Promise<{ error?: string; created: number }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado", created: 0 };

  // Limpiar PENDING obsoletos (fecha anterior a hoy) que no fueron confirmados ni descartados
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  await prisma.transaction.updateMany({
    where: {
      userId: user.id,
      status: "PENDING",
      deletedAt: null,
      date: { lt: todayStart },
      description: { startsWith: "[recurrente:" },
    },
    data: { deletedAt: new Date() },
  });

  const recurrings = await prisma.recurringTransaction.findMany({
    where: { userId: user.id, isActive: true },
  });

  if (recurrings.length === 0) return { created: 0 };

  const today = new Date();
  today.setHours(23, 59, 59, 999);

  // Rango del mes
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0, 23, 59, 59);

  // Verificar cuáles ya existen (PENDING o CONFIRMED) este mes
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
    existing.map((t) => {
      const match = t.description?.match(/^\[recurrente:([^\]]+)\]/);
      return match ? match[1] : "";
    })
  );

  async function getOrCreateAccount(currency: "ARS" | "USD") {
    const acc = await prisma.account.findFirst({
      where: { userId: user!.id, currency, deletedAt: null },
      orderBy: { createdAt: "asc" },
    });
    if (acc) return acc;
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

    // Solo crear si la fecha ya llegó
    if (date > today) continue;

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
        status: "PENDING",
      },
    });
    created++;
  }

  revalidatePath("/transactions");
  revalidatePath("/overview");
  return { created };
}

export async function confirmTransaction(
  id: string,
  amount?: number
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.transaction.updateMany({
    where: { id, userId: user.id, status: "PENDING" },
    data: {
      status: "CONFIRMED",
      ...(amount != null && amount > 0 ? { amount } : {}),
    },
  });

  revalidatePath("/transactions");
  revalidatePath("/overview");
  return { success: true };
}

export async function discardPendingTransaction(id: string): Promise<{ error?: string }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.transaction.updateMany({
    where: { id, userId: user.id, status: "PENDING" },
    data: { deletedAt: new Date() },
  });

  revalidatePath("/transactions");
  return {};
}
