"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_BROKERS } from "@/lib/data/holding-catalog";

export async function seedDefaultBrokers(): Promise<{ error?: string; count: number }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado", count: 0 };

  const existing = await prisma.holdingBroker.count({ where: { userId: user.id } });
  if (existing > 0) return { count: 0 };

  for (const broker of DEFAULT_BROKERS) {
    const created = await prisma.holdingBroker.create({
      data: { userId: user.id, name: broker.name },
    });
    await prisma.holdingProduct.createMany({
      data: broker.products.map((p) => ({
        brokerId: created.id,
        userId: user.id,
        name: p.name,
        type: p.type as Parameters<typeof prisma.holdingProduct.create>[0]["data"]["type"],
        currency: p.currency as Parameters<typeof prisma.holdingProduct.create>[0]["data"]["currency"],
      })),
    });
  }

  revalidatePath("/settings");
  return { count: DEFAULT_BROKERS.length };
}

export async function createBroker(name: string): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };
  if (!name.trim()) return { error: "Ingresá el nombre del broker" };

  const exists = await prisma.holdingBroker.findUnique({
    where: { userId_name: { userId: user.id, name: name.trim() } },
  });
  if (exists) {
    if (!exists.isActive) {
      await prisma.holdingBroker.update({ where: { id: exists.id }, data: { isActive: true } });
      revalidatePath("/settings");
      return { success: true };
    }
    return { error: "Ya existe ese broker" };
  }

  await prisma.holdingBroker.create({ data: { userId: user.id, name: name.trim() } });
  revalidatePath("/settings");
  return { success: true };
}

export async function deleteBroker(id: string): Promise<{ error?: string }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.holdingBroker.updateMany({ where: { id, userId: user.id }, data: { isActive: false } });
  revalidatePath("/settings");
  return {};
}

export async function createProduct(input: {
  brokerId: string;
  name: string;
  type: string;
  currency: string;
}): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };
  if (!input.name.trim()) return { error: "Ingresá el nombre del producto" };

  const broker = await prisma.holdingBroker.findFirst({ where: { id: input.brokerId, userId: user.id } });
  if (!broker) return { error: "Broker no encontrado" };

  await prisma.holdingProduct.create({
    data: {
      brokerId: input.brokerId,
      userId: user.id,
      name: input.name.trim(),
      type: input.type as Parameters<typeof prisma.holdingProduct.create>[0]["data"]["type"],
      currency: input.currency as Parameters<typeof prisma.holdingProduct.create>[0]["data"]["currency"],
    },
  });

  revalidatePath("/settings");
  return { success: true };
}

export async function deleteProduct(id: string): Promise<{ error?: string }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.holdingProduct.updateMany({ where: { id, userId: user.id }, data: { isActive: false } });
  revalidatePath("/settings");
  return {};
}
