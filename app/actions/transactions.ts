"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.number().positive(),
  currency: z.enum(["ARS", "USD"]),
  category: z.string().min(1),
  description: z.string().optional(),
  date: z.string().min(1),
});

async function getOrCreateAccount(userId: string, currency: "ARS" | "USD") {
  const existing = await prisma.account.findFirst({
    where: { userId, currency, deletedAt: null },
    orderBy: { createdAt: "asc" },
  });
  if (existing) return existing;
  return prisma.account.create({
    data: {
      userId,
      name: currency === "ARS" ? "Cuenta Principal" : "Cuenta USD",
      type: "CHECKING",
      currency,
      balance: 0,
    },
  });
}

export async function createTransaction(
  input: unknown
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { type, amount, currency, category, description, date } = parsed.data;
  const account = await getOrCreateAccount(user.id, currency);

  await prisma.transaction.create({
    data: {
      userId: user.id,
      accountId: account.id,
      type,
      amount,
      currency,
      category,
      description,
      date: new Date(date),
    },
  });

  revalidatePath("/transactions");
  revalidatePath("/overview");
  return { success: true };
}

export async function updateTransaction(
  id: string,
  input: unknown
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { type, amount, currency, category, description, date } = parsed.data;
  await prisma.transaction.updateMany({
    where: { id, userId: user.id, deletedAt: null },
    data: { type, amount, currency, category, description, date: new Date(date) },
  });

  revalidatePath("/transactions");
  revalidatePath("/overview");
  return { success: true };
}

export async function deleteTransaction(
  id: string
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.transaction.updateMany({
    where: { id, userId: user.id },
    data: { deletedAt: new Date() },
  });

  revalidatePath("/transactions");
  revalidatePath("/overview");
  return { success: true };
}
