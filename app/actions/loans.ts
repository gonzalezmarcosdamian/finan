"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const loanSchema = z.object({
  debtor: z.string().min(1, "Ingresá el nombre del deudor"),
  amount: z.number().positive("El monto debe ser mayor a cero"),
  currency: z.enum(["ARS", "USD"]),
  description: z.string().optional(),
  loanDate: z.string().min(1, "Ingresá la fecha"),
  dueDate: z.string().optional(),
});

export async function createLoan(
  input: unknown
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const parsed = loanSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { debtor, amount, currency, description, loanDate, dueDate } = parsed.data;

  await prisma.loan.create({
    data: {
      userId: user.id,
      debtor,
      amount,
      currency,
      description,
      loanDate: new Date(loanDate),
      dueDate: dueDate ? new Date(dueDate) : null,
    },
  });

  revalidatePath("/transactions");
  revalidatePath("/overview");
  return { success: true };
}

const updateLoanSchema = z.object({
  debtor: z.string().min(1, "Ingresá el nombre del deudor"),
  amount: z.number().positive("El monto debe ser mayor a cero"),
  currency: z.enum(["ARS", "USD"]),
  description: z.string().optional(),
  dueDate: z.string().optional(),
});

export async function updateLoan(
  loanId: string,
  input: unknown
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const parsed = updateLoanSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { debtor, amount, currency, description, dueDate } = parsed.data;

  await prisma.loan.updateMany({
    where: { id: loanId, userId: user.id, deletedAt: null },
    data: {
      debtor,
      amount,
      currency,
      description,
      dueDate: dueDate ? new Date(dueDate) : null,
    },
  });

  revalidatePath("/transactions");
  revalidatePath("/overview");
  return { success: true };
}

export async function addRepayment(
  loanId: string,
  amount: number,
  note?: string
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const loan = await prisma.loan.findFirst({ where: { id: loanId, userId: user.id, deletedAt: null } });
  if (!loan) return { error: "Préstamo no encontrado" };

  await prisma.loanRepayment.create({
    data: { loanId, amount, note, date: new Date() },
  });

  // Check if fully repaid
  const repayments = await prisma.loanRepayment.findMany({ where: { loanId } });
  const totalRepaid = repayments.reduce((s, r) => s + Number(r.amount), 0);
  if (totalRepaid >= Number(loan.amount)) {
    await prisma.loan.update({ where: { id: loanId }, data: { status: "PAID" } });
  }

  revalidatePath("/transactions");
  revalidatePath("/overview");
  return { success: true };
}

export async function markLoanPaid(
  loanId: string
): Promise<{ error?: string }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.loan.updateMany({
    where: { id: loanId, userId: user.id },
    data: { status: "PAID" },
  });

  revalidatePath("/transactions");
  revalidatePath("/overview");
  return {};
}

export async function deleteLoan(
  loanId: string
): Promise<{ error?: string }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  await prisma.loan.updateMany({
    where: { id: loanId, userId: user.id },
    data: { deletedAt: new Date() },
  });

  revalidatePath("/transactions");
  revalidatePath("/overview");
  return {};
}
