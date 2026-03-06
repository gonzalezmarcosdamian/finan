/** Calcula la fecha efectiva en un mes dado a partir del dayRule */
export function resolveDayRule(year: number, month: number, dayRule: string): Date {
  if (dayRule === "LAST") {
    return new Date(year, month + 1, 0); // último día
  }
  if (dayRule === "SECOND_TO_LAST") {
    return new Date(year, month + 1, -1); // anteúltimo día
  }
  const day = parseInt(dayRule, 10);
  const lastDay = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(day, lastDay));
}
