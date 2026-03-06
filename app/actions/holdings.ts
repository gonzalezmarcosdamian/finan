"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const HOLDING_TYPE_VALUES = [
  "CUENTA_REMUNERADA",
  "FCI_ARS",
  "FCI_USD",
  "USDT",
  "USD_CASH",
  "PLAZO_FIJO",
  "ACCIONES_BONOS",
  "OTRO",
] as const;

const holdingSchema = z.object({
  platform: z.string().min(1, "Ingresá la plataforma"),
  name: z.string().min(1, "Ingresá el nombre del instrumento"),
  type: z.enum(HOLDING_TYPE_VALUES),
  currency: z.enum(["ARS", "USD"]),
  initialBalance: z.number().positive().optional(),
  initialDate: z.string().optional(),
});

const holdingUpdateSchema = z.object({
  platform: z.string().min(1, "Ingresá la plataforma"),
  name: z.string().min(1, "Ingresá el nombre del instrumento"),
  type: z.enum(HOLDING_TYPE_VALUES),
  currency: z.enum(["ARS", "USD"]),
});

export async function createHolding(
  input: unknown
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const parsed = holdingSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { platform, name, type, currency, initialBalance, initialDate } = parsed.data;

  const holding = await prisma.holding.create({
    data: { userId: user.id, platform, name, type, currency },
  });

  if (initialBalance && initialBalance > 0) {
    const date = initialDate ? new Date(initialDate) : new Date();
    await prisma.holdingSnapshot.create({
      data: { holdingId: holding.id, userId: user.id, date, balance: initialBalance },
    });
  }

  revalidatePath("/patrimony");
  return { success: true };
}

const snapshotSchema = z.object({
  holdingId: z.string().min(1),
  date: z.string().min(1),
  balance: z.number().positive("El saldo debe ser mayor a cero"),
});

export async function addSnapshot(
  input: unknown
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const parsed = snapshotSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { holdingId, date, balance } = parsed.data;

  const holding = await prisma.holding.findFirst({
    where: { id: holdingId, userId: user.id },
  });
  if (!holding) return { error: "Tenencia no encontrada" };

  await prisma.holdingSnapshot.upsert({
    where: { holdingId_date: { holdingId, date: new Date(date) } },
    update: { balance },
    create: { holdingId, userId: user.id, date: new Date(date), balance },
  });

  revalidatePath("/patrimony");
  return { success: true };
}

export async function updateHolding(
  id: string,
  input: unknown
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const parsed = holdingUpdateSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  await prisma.holding.updateMany({
    where: { id, userId: user.id, isActive: true },
    data: parsed.data,
  });

  revalidatePath("/patrimony");
  return { success: true };
}

export async function deleteHolding(
  id: string
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.holding.updateMany({
    where: { id, userId: user.id },
    data: { isActive: false },
  });

  revalidatePath("/patrimony");
  return { success: true };
}
