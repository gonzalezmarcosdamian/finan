import { prisma } from "@/lib/prisma";
import { EXPENSE_CATEGORIES_GROUPED, INCOME_CATEGORIES } from "@/lib/constants/categories";

export type CategoryItem = { value: string; label: string };
export type CategoryGroup = { group: string; items: CategoryItem[] };
export type FormCategories = { expense: CategoryGroup[]; income: CategoryGroup[] };

export async function getCategories(userId: string) {
  return prisma.category.findMany({
    where: { userId, isActive: true },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
}

export type CategoryRow = Awaited<ReturnType<typeof getCategories>>[number];

export function buildFormCategories(rows: CategoryRow[]): FormCategories {
  if (rows.length === 0) {
    // Fallback to hardcoded constants
    return {
      expense: EXPENSE_CATEGORIES_GROUPED.map((g) => ({
        group: g.group,
        items: g.items.map((i) => ({ value: i.value, label: i.label })),
      })),
      income: [{ group: "Ingresos", items: INCOME_CATEGORIES.map((i) => ({ value: i.value, label: i.label })) }],
    };
  }

  const expenseMap = new Map<string, CategoryItem[]>();
  const incomeMap = new Map<string, CategoryItem[]>();

  for (const row of rows) {
    const map = row.type === "EXPENSE" ? expenseMap : incomeMap;
    if (!map.has(row.group)) map.set(row.group, []);
    map.get(row.group)!.push({ value: row.name, label: row.name });
  }

  return {
    expense: Array.from(expenseMap.entries()).map(([group, items]) => ({ group, items })),
    income: Array.from(incomeMap.entries()).map(([group, items]) => ({ group, items })),
  };
}

/** Default seed data */
export const DEFAULT_CATEGORIES: Array<{ type: "INCOME" | "EXPENSE"; group: string; name: string; order: number }> = [
  // EXPENSE
  { type: "EXPENSE", group: "Ahorro", name: "Ahorro", order: 0 },
  { type: "EXPENSE", group: "Gastos Fijos", name: "Vivienda", order: 10 },
  { type: "EXPENSE", group: "Gastos Fijos", name: "Servicios", order: 11 },
  { type: "EXPENSE", group: "Gastos Fijos", name: "Luz", order: 12 },
  { type: "EXPENSE", group: "Gastos Fijos", name: "Gas", order: 13 },
  { type: "EXPENSE", group: "Gastos Fijos", name: "Internet", order: 14 },
  { type: "EXPENSE", group: "Gastos Fijos", name: "Suscripción", order: 15 },
  { type: "EXPENSE", group: "Gastos Fijos", name: "Seguro auto", order: 16 },
  { type: "EXPENSE", group: "Gastos Fijos", name: "Casa", order: 17 },
  { type: "EXPENSE", group: "Gastos Fijos", name: "Salud", order: 18 },
  { type: "EXPENSE", group: "Gastos Variables", name: "Comida", order: 20 },
  { type: "EXPENSE", group: "Gastos Variables", name: "Social", order: 21 },
  { type: "EXPENSE", group: "Gastos Variables", name: "Transporte", order: 22 },
  { type: "EXPENSE", group: "Gastos Variables", name: "Limpieza", order: 23 },
  { type: "EXPENSE", group: "Gastos Variables", name: "Cuidado personal", order: 24 },
  { type: "EXPENSE", group: "Gastos Variables", name: "Ropa", order: 25 },
  { type: "EXPENSE", group: "Gastos Variables", name: "Trabajo", order: 26 },
  { type: "EXPENSE", group: "Gastos Variables", name: "Emprendimiento", order: 27 },
  { type: "EXPENSE", group: "Gastos Variables", name: "Tarjetas", order: 28 },
  { type: "EXPENSE", group: "Gastos Variables", name: "Otros", order: 29 },
  // INCOME
  { type: "INCOME", group: "Ingresos", name: "Sueldo", order: 0 },
  { type: "INCOME", group: "Ingresos", name: "Honorarios por servicios", order: 1 },
  { type: "INCOME", group: "Ingresos", name: "Otros", order: 2 },
];
