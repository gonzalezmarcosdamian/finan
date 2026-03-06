"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  type: z.enum(["STOCK", "CEDEAR", "MUTUAL_FUND", "CRYPTO", "OTHER"]),
  name: z.string().min(1),
  ticker: z.string().optional(),
  quantity: z.number().positive(),
  purchasePrice: z.number().positive(),
  currency: z.enum(["ARS", "USD"]),
});

export async function createInvestment(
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

  const { type, name, ticker, quantity, purchasePrice, currency } = parsed.data;

  await prisma.investment.create({
    data: {
      userId: user.id,
      type,
      name,
      ticker: ticker || null,
      quantity,
      purchasePrice,
      currency,
    },
  });

  revalidatePath("/patrimony");
  return { success: true };
}

export async function deleteInvestment(
  id: string
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.investment.deleteMany({
    where: { id, userId: user.id },
  });

  revalidatePath("/patrimony");
  return { success: true };
}
