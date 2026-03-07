export const EXPENSE_CATEGORIES_GROUPED = [
  {
    group: "Ahorro",
    items: [
      { value: "Ahorro", label: "Ahorro" },
    ],
  },
  {
    group: "Gastos Fijos",
    items: [
      { value: "Vivienda", label: "Vivienda" },
      { value: "Servicios", label: "Servicios" },
      { value: "Suscripción", label: "Suscripciones" },
      { value: "Seguro auto", label: "Seguro auto" },
      { value: "Casa", label: "Casa" },
      { value: "Salud", label: "Salud" },
    ],
  },
  {
    group: "Gastos Variables",
    items: [
      { value: "Comida", label: "Comida" },
      { value: "Social", label: "Social / Salidas" },
      { value: "Transporte", label: "Transporte" },
      { value: "Limpieza", label: "Limpieza" },
      { value: "Cuidado personal", label: "Cuidado personal" },
      { value: "Ropa", label: "Ropa" },
      { value: "Trabajo", label: "Trabajo" },
      { value: "Emprendimiento", label: "Emprendimiento" },
      { value: "Tarjetas", label: "Tarjetas" },
      { value: "Otros", label: "Otros" },
    ],
  },
] as const;

// Flat list for display lookups
export const EXPENSE_CATEGORIES: Array<{ value: string; label: string }> =
  EXPENSE_CATEGORIES_GROUPED.flatMap((g) => [...g.items]);

export const INCOME_CATEGORIES = [
  { value: "Sueldo", label: "Sueldo" },
  { value: "Honorarios por servicios", label: "Honorarios por servicios" },
  { value: "Otros", label: "Otros" },
] as const;

export const INVESTMENT_TYPES = [
  { value: "STOCK", label: "Acción" },
  { value: "CEDEAR", label: "CEDEAR" },
  { value: "MUTUAL_FUND", label: "Fondo Común (FCI)" },
  { value: "CRYPTO", label: "Cripto" },
  { value: "OTHER", label: "Otro" },
] as const;

export const BURSATIL_TYPES = new Set(["STOCK", "CEDEAR"]);

// Normalization map: old DB values → new canonical values
export const CATEGORY_NORMALIZE: Record<string, string> = {
  // Old lowercase format
  alimentacion: "Comida",
  supermercado: "Comida",
  transporte: "Transporte",
  alquiler: "Vivienda",
  servicios: "Servicios",
  salud: "Salud",
  educacion: "Trabajo",
  ropa: "Ropa",
  entretenimiento: "Social",
  restaurante: "Comida",
  combustible: "Transporte",
  farmacia: "Salud",
  otros: "Otros",
  // Old INCOME lowercase / renamed
  sueldo: "Sueldo",
  honorarios: "Honorarios por servicios",
  "Honorarios": "Honorarios por servicios",
  "Honorarios / Freelance": "Honorarios por servicios",
  alquiler_cobrado: "Otros",
  "Alquiler cobrado": "Otros",
  inversiones: "Otros",
  "Inversiones": "Otros",
  // Merge Joda/Social → Social
  "Joda/Social": "Social",
};
