/**
 * seed-historical.ts
 * Importa datos históricos del Excel al sistema.
 *
 * Ejecutar con:
 *   npx tsx scripts/seed-historical.ts
 *
 * Requiere .env con DATABASE_URL, DIRECT_URL y SUPABASE_SERVICE_ROLE_KEY
 */

import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

const prisma = new PrismaClient();

function d(s: string): Date {
  return new Date(s + "T12:00:00-03:00");
}

// ─────────────────────────────────────────────
// TRANSACCIONES DEL EXCEL (Ahorro excluido)
// [fecha, categoría, descripción, monto ARS, tipo]
// ─────────────────────────────────────────────
type TxRow = [string, string, string, number, "INCOME" | "EXPENSE"];

const TX_EXCEL: TxRow[] = [
  // ── JULIO 2025 ──
  ["2025-07-30", "Sueldo", "Haberes Ualá Julio", 3976267, "INCOME"],

  // ── AGOSTO 2025 ──
  ["2025-08-01", "Comida", "Pollo supermercado", 45000, "EXPENSE"],
  ["2025-08-03", "Joda/Social", "Salida con amigos", 300000, "EXPENSE"],
  ["2025-08-04", "Servicios", "Internet + Cel/TV", 60099, "EXPENSE"],
  ["2025-08-05", "Vivienda", "Alquiler depto", 800000, "EXPENSE"],
  ["2025-08-05", "Vivienda", "Expensas depto", 305000, "EXPENSE"],
  ["2025-08-05", "Vivienda", "Expensas cochera", 43000, "EXPENSE"],
  ["2025-08-05", "Servicios", "Luz", 69086, "EXPENSE"],
  ["2025-08-05", "Servicios", "Gas", 4187, "EXPENSE"],
  ["2025-08-06", "Salud", "Gym principal", 40000, "EXPENSE"],
  ["2025-08-06", "Salud", "Gym SportClub", 14000, "EXPENSE"],
  ["2025-08-06", "Salud", "Psicólogo (4 sesiones)", 100000, "EXPENSE"],
  ["2025-08-06", "Comida", "Carne", 43000, "EXPENSE"],
  ["2025-08-06", "Comida", "Verduras", 25000, "EXPENSE"],
  ["2025-08-06", "Transporte", "Uber", 7500, "EXPENSE"],
  ["2025-08-06", "Joda/Social", "Cervezas con amigos", 25000, "EXPENSE"],
  ["2025-08-07", "Seguro auto", "Seguro mensual", 71000, "EXPENSE"],
  ["2025-08-07", "Suscripción", "Spotify", 2500, "EXPENSE"],
  ["2025-08-10", "Suscripción", "ChatGPT", 25000, "EXPENSE"],
  ["2025-08-10", "Suscripción", "YouTube Premium", 2500, "EXPENSE"],
  ["2025-08-19", "Limpieza", "Limpieza de hogar", 30000, "EXPENSE"],
  ["2025-08-19", "Comida", "McDonald's", 13500, "EXPENSE"],
  ["2025-08-19", "Cuidado personal", "Peluquería", 17000, "EXPENSE"],
  ["2025-08-21", "Joda/Social", "Salida boliche", 30000, "EXPENSE"],
  ["2025-08-22", "Comida", "Cena amigos River", 41000, "EXPENSE"],
  ["2025-08-22", "Comida", "Almuerzo cowork", 16000, "EXPENSE"],
  ["2025-08-22", "Comida", "Cena afuera", 28000, "EXPENSE"],
  ["2025-08-22", "Transporte", "Uber", 3500, "EXPENSE"],
  ["2025-08-23", "Comida", "Supermercado", 28523, "EXPENSE"],
  ["2025-08-23", "Joda/Social", "Cervezas con amigos", 20000, "EXPENSE"],
  ["2025-08-23", "Joda/Social", "Salida con amigos", 30000, "EXPENSE"],
  ["2025-08-23", "Transporte", "Uber", 3500, "EXPENSE"],
  ["2025-08-24", "Transporte", "Nafta tanque lleno", 70000, "EXPENSE"],
  ["2025-08-24", "Salud", "Suplementos", 48000, "EXPENSE"],
  ["2025-08-25", "Comida", "Verdulería", 17700, "EXPENSE"],
  ["2025-08-25", "Comida", "Wrap pollo PedidosYa", 15500, "EXPENSE"],
  ["2025-08-26", "Cuidado personal", "Peluquería", 17000, "EXPENSE"],
  ["2025-08-28", "Joda/Social", "Fútbol + asado", 23000, "EXPENSE"],
  ["2025-08-28", "Salud", "Gym SportClub", 14000, "EXPENSE"],
  ["2025-08-29", "Sueldo", "Haberes Ualá Agosto", 3966944, "INCOME"],
  ["2025-08-29", "Joda/Social", "Palacio Alsina", 37500, "EXPENSE"],
  ["2025-08-29", "Joda/Social", "Palacio Alsina (2)", 95000, "EXPENSE"],
  ["2025-08-29", "Comida", "Pedidos Ya", 32000, "EXPENSE"],
  ["2025-08-31", "Joda/Social", "Almuerzo con amigos", 21000, "EXPENSE"],

  // ── SEPTIEMBRE 2025 ──
  ["2025-09-01", "Suscripción", "Spotify", 2500, "EXPENSE"],
  ["2025-09-01", "Suscripción", "YouTube Premium", 3500, "EXPENSE"],
  ["2025-09-01", "Suscripción", "ChatGPT", 25000, "EXPENSE"],
  ["2025-09-02", "Social", "Regalo", 95000, "EXPENSE"],
  ["2025-09-02", "Comida", "Carnicería", 30500, "EXPENSE"],
  ["2025-09-02", "Salud", "Carillas", 360000, "EXPENSE"],
  ["2025-09-02", "Servicios", "Gas", 24315, "EXPENSE"],
  ["2025-09-03", "Emprendimiento", "Vacas", 60000, "EXPENSE"],
  ["2025-09-03", "Tarjetas", "Visa Galicia", 486563, "EXPENSE"],
  ["2025-09-03", "Servicios", "Internet + Cel/TV", 64499, "EXPENSE"],
  ["2025-09-03", "Servicios", "Luz", 33345, "EXPENSE"],
  ["2025-09-04", "Comida", "Café", 26500, "EXPENSE"],
  ["2025-09-05", "Comida", "Pedidos Ya", 60000, "EXPENSE"],
  ["2025-09-06", "Cuidado personal", "Peluquería", 17000, "EXPENSE"],
  ["2025-09-06", "Social", "Cena social", 10000, "EXPENSE"],
  ["2025-09-06", "Comida", "Carnicería", 38000, "EXPENSE"],
  ["2025-09-06", "Social", "Salida con amigos", 17000, "EXPENSE"],
  ["2025-09-09", "Joda/Social", "Cumple Gus", 18000, "EXPENSE"],
  ["2025-09-09", "Comida", "Verduras", 10000, "EXPENSE"],
  ["2025-09-09", "Salud", "Psicólogo (4 sesiones)", 100000, "EXPENSE"],
  ["2025-09-10", "Comida", "Carne", 27765, "EXPENSE"],
  ["2025-09-10", "Comida", "Supermercado", 39752, "EXPENSE"],
  ["2025-09-10", "Vivienda", "Alquiler depto", 800000, "EXPENSE"],
  ["2025-09-10", "Vivienda", "Expensas depto", 300000, "EXPENSE"],
  ["2025-09-10", "Vivienda", "Expensas cochera", 42000, "EXPENSE"],
  ["2025-09-10", "Seguro auto", "Seguro mensual", 71000, "EXPENSE"],
  ["2025-09-11", "Joda/Social", "Asado - Leo", 70000, "EXPENSE"],
  ["2025-09-14", "Joda/Social", "Salidas", 100000, "EXPENSE"],
  ["2025-09-16", "Comida", "Cena", 15000, "EXPENSE"],
  ["2025-09-16", "Joda/Social", "Viaje a Baires", 193700, "EXPENSE"],
  ["2025-09-16", "Joda/Social", "Viaje a Baires - extras", 34500, "EXPENSE"],
  ["2025-09-17", "Comida", "Cena", 54500, "EXPENSE"],
  ["2025-09-17", "Comida", "Verduras", 20000, "EXPENSE"],
  ["2025-09-18", "Limpieza", "Limpieza de hogar", 32000, "EXPENSE"],
  ["2025-09-22", "Joda/Social", "Viaje a Victoria - Entrada", 75000, "EXPENSE"],
  ["2025-09-22", "Joda/Social", "Viaje a Victoria - Comida", 45000, "EXPENSE"],
  ["2025-09-22", "Joda/Social", "Viaje a Victoria - Comida 2", 40000, "EXPENSE"],
  ["2025-09-22", "Joda/Social", "Viaje a Victoria - Estadía", 60000, "EXPENSE"],
  ["2025-09-22", "Joda/Social", "Viaje a Victoria - Nafta", 100000, "EXPENSE"],
  ["2025-09-22", "Joda/Social", "Viaje a Victoria - Arcana", 50000, "EXPENSE"],
  ["2025-09-22", "Joda/Social", "Viaje a Victoria - Peajes", 10000, "EXPENSE"],
  ["2025-09-22", "Comida", "Cena", 30000, "EXPENSE"],
  ["2025-09-23", "Servicios", "Luz", 24635, "EXPENSE"],
  ["2025-09-25", "Comida", "Verdulería", 6450, "EXPENSE"],
  ["2025-09-29", "Joda/Social", "Find Fruta y Forja (entrada)", 60000, "EXPENSE"],
  ["2025-09-29", "Joda/Social", "Find Fruta y Forja (consumo)", 160000, "EXPENSE"],
  ["2025-09-29", "Joda/Social", "Find Fruta y Forja (cena)", 120000, "EXPENSE"],
  ["2025-09-29", "Transporte", "Nafta Buenos Aires", 65000, "EXPENSE"],
  ["2025-09-29", "Joda/Social", "Find Fruta y Forja (extras)", 20000, "EXPENSE"],
  ["2025-09-29", "Sueldo", "Haberes Ualá Septiembre", 5225256, "INCOME"],

  // ── OCTUBRE 2025 ──
  ["2025-10-01", "Servicios", "Luz", 25500, "EXPENSE"],
  ["2025-10-06", "Joda/Social", "Viaje a Buenos Aires", 300000, "EXPENSE"],
  ["2025-10-06", "Comida", "Comida Buenos Aires", 70000, "EXPENSE"],
  ["2025-10-07", "Comida", "Comida Buenos Aires", 120000, "EXPENSE"],
  ["2025-10-08", "Joda/Social", "Viaje a Buenos Aires - extras", 200000, "EXPENSE"],
  ["2025-10-08", "Vivienda", "Alquiler depto", 837000, "EXPENSE"],
  ["2025-10-08", "Vivienda", "Expensas depto", 305000, "EXPENSE"],
  ["2025-10-08", "Vivienda", "Expensas cochera", 39000, "EXPENSE"],
  ["2025-10-17", "Transporte", "Nafta viaje a Córdoba", 110000, "EXPENSE"],
  ["2025-10-17", "Transporte", "Peajes", 6000, "EXPENSE"],
  ["2025-10-17", "Seguro auto", "Seguro mensual", 75200, "EXPENSE"],
  ["2025-10-17", "Suscripción", "Spotify", 2500, "EXPENSE"],
  ["2025-10-17", "Suscripción", "ChatGPT", 25000, "EXPENSE"],
  ["2025-10-17", "Suscripción", "YouTube Premium", 2500, "EXPENSE"],
  ["2025-10-20", "Tarjetas", "Visa Galicia", 27000, "EXPENSE"],
  ["2025-10-20", "Tarjetas", "Master", 170000, "EXPENSE"],
  ["2025-10-20", "Tarjetas", "Master (2)", 270000, "EXPENSE"],
  ["2025-10-20", "Comida", "Café moka", 26000, "EXPENSE"],
  ["2025-10-20", "Comida", "Rio Colorado aportes", 38000, "EXPENSE"],
  ["2025-10-20", "Comida", "Pedido regreso a Córdoba", 80000, "EXPENSE"],
  ["2025-10-20", "Joda/Social", "Regalo Mamá", 80000, "EXPENSE"],
  ["2025-10-20", "Joda/Social", "Cumple Luli", 120000, "EXPENSE"],
  ["2025-10-24", "Comida", "Depto", 50000, "EXPENSE"],
  ["2025-10-24", "Limpieza", "Limpieza de hogar", 32000, "EXPENSE"],
  ["2025-10-24", "Comida", "Supermercado", 25000, "EXPENSE"],
  ["2025-10-24", "Servicios", "Internet + Cel/TV", 75000, "EXPENSE"],
  ["2025-10-24", "Servicios", "Luz", 25000, "EXPENSE"],
  ["2025-10-24", "Servicios", "Gas", 10000, "EXPENSE"],
  ["2025-10-29", "Salud", "Psicólogo (4 sesiones)", 112000, "EXPENSE"],
  ["2025-10-30", "Sueldo", "Haberes Ualá Octubre", 5830200, "INCOME"],

  // ── NOVIEMBRE 2025 ──
  ["2025-11-02", "Comida", "Supermercado", 75000, "EXPENSE"],
  ["2025-11-02", "Comida", "Supermercado (2)", 44000, "EXPENSE"],
  ["2025-11-02", "Comida", "Supermercado (3)", 17500, "EXPENSE"],
  ["2025-11-02", "Comida", "McDonald's", 17000, "EXPENSE"],
  ["2025-11-02", "Comida", "Helado", 10000, "EXPENSE"],
  ["2025-11-02", "Comida", "Supermercado (4)", 60000, "EXPENSE"],
  ["2025-11-02", "Ropa", "Bowen", 250000, "EXPENSE"],
  ["2025-11-02", "Salud", "Masaje", 25000, "EXPENSE"],
  ["2025-11-02", "Comida", "Supermercado (5)", 33000, "EXPENSE"],
  ["2025-11-02", "Salud", "Medicamentos", 25000, "EXPENSE"],
  ["2025-11-04", "Comida", "Verdulería", 18000, "EXPENSE"],
  ["2025-11-04", "Comida", "Merienda", 16000, "EXPENSE"],
  ["2025-11-04", "Comida", "Cena", 40000, "EXPENSE"],
  ["2025-11-04", "Joda/Social", "Salida", 100000, "EXPENSE"],
  ["2025-11-07", "Tarjetas", "Master y VISA Galicia", 764322, "EXPENSE"],
  ["2025-11-10", "Servicios", "Internet + Cel/TV", 79999, "EXPENSE"],
  ["2025-11-10", "Vivienda", "Alquiler depto", 835000, "EXPENSE"],
  ["2025-11-10", "Vivienda", "Expensas depto", 308000, "EXPENSE"],
  ["2025-11-10", "Vivienda", "Expensas cochera", 43000, "EXPENSE"],
  ["2025-11-10", "Servicios", "Gas", 9500, "EXPENSE"],
  ["2025-11-10", "Servicios", "Luz", 22500, "EXPENSE"],
  ["2025-11-10", "Salud", "Gym principal", 41000, "EXPENSE"],
  ["2025-11-10", "Salud", "Gym SportClub", 16000, "EXPENSE"],
  ["2025-11-10", "Salud", "Psicólogo (4 sesiones)", 112000, "EXPENSE"],
  ["2025-11-10", "Seguro auto", "Seguro mensual", 80000, "EXPENSE"],
  ["2025-11-10", "Cuidado personal", "Peluquería", 24000, "EXPENSE"],
  ["2025-11-11", "Salud", "Farmacity", 68000, "EXPENSE"],
  ["2025-11-16", "Comida", "Pedido", 94000, "EXPENSE"],
  ["2025-11-16", "Joda/Social", "Estacionamiento", 5000, "EXPENSE"],
  ["2025-11-16", "Joda/Social", "Viejo Lobo", 27840, "EXPENSE"],
  ["2025-11-16", "Comida", "Vea", 20000, "EXPENSE"],
  ["2025-11-16", "Comida", "Carne", 54860, "EXPENSE"],
  ["2025-11-16", "Joda/Social", "Regalo Dom", 15000, "EXPENSE"],
  ["2025-11-16", "Comida", "Verdulería", 15000, "EXPENSE"],
  ["2025-11-20", "Cuidado personal", "Pelo", 154000, "EXPENSE"],
  ["2025-11-21", "Comida", "Café", 8000, "EXPENSE"],
  ["2025-11-21", "Trabajo", "PC", 1699990, "EXPENSE"],
  ["2025-11-24", "Joda/Social", "Plaza de la Música", 50000, "EXPENSE"],
  ["2025-11-24", "Casa", "Plantas", 85000, "EXPENSE"],
  ["2025-11-24", "Casa", "Soporte", 58000, "EXPENSE"],
  ["2025-11-27", "Sueldo", "Haberes Ualá Noviembre", 6174966, "INCOME"],
  ["2025-11-28", "Comida", "Supermercado", 40000, "EXPENSE"],
  ["2025-11-28", "Comida", "Supermercado (2)", 200000, "EXPENSE"],

  // ── DICIEMBRE 2025 (datos reales del Excel) ──
  ["2025-12-03", "Comida", "Proteína", 77500, "EXPENSE"],
  ["2025-12-06", "Comida", "Supermercado", 75000, "EXPENSE"],
  ["2025-12-06", "Comida", "Supermercado (2)", 52000, "EXPENSE"],
  ["2025-12-06", "Comida", "Cena Mati", 28000, "EXPENSE"],
  ["2025-12-06", "Servicios", "Luz (Noviembre)", 19500, "EXPENSE"],
  ["2025-12-06", "Comida", "Carne", 30000, "EXPENSE"],

  // ── DICIEMBRE 2025 (estimado en base a noviembre) ──
  ["2025-12-01", "Suscripción", "Spotify", 2600, "EXPENSE"],
  ["2025-12-01", "Suscripción", "YouTube Premium", 3600, "EXPENSE"],
  ["2025-12-01", "Suscripción", "ChatGPT", 26000, "EXPENSE"],
  ["2025-12-10", "Vivienda", "Alquiler depto", 860000, "EXPENSE"],
  ["2025-12-10", "Vivienda", "Expensas depto", 315000, "EXPENSE"],
  ["2025-12-10", "Vivienda", "Expensas cochera", 45000, "EXPENSE"],
  ["2025-12-10", "Servicios", "Internet + Cel/TV", 82000, "EXPENSE"],
  ["2025-12-10", "Servicios", "Gas", 10000, "EXPENSE"],
  ["2025-12-10", "Salud", "Gym principal", 42000, "EXPENSE"],
  ["2025-12-10", "Salud", "Gym SportClub", 17000, "EXPENSE"],
  ["2025-12-10", "Salud", "Psicólogo (4 sesiones)", 115000, "EXPENSE"],
  ["2025-12-10", "Seguro auto", "Seguro mensual", 82000, "EXPENSE"],
  ["2025-12-20", "Limpieza", "Limpieza de hogar", 35000, "EXPENSE"],
  ["2025-12-12", "Comida", "Supermercado", 80000, "EXPENSE"],
  ["2025-12-15", "Comida", "Verdulería y carnicería", 50000, "EXPENSE"],
  ["2025-12-18", "Joda/Social", "Reunión fin de año", 150000, "EXPENSE"],
  ["2025-12-20", "Comida", "Supermercado navidad", 120000, "EXPENSE"],
  ["2025-12-24", "Joda/Social", "Navidad - cena", 100000, "EXPENSE"],
  ["2025-12-29", "Transporte", "Nafta", 85000, "EXPENSE"],
  ["2025-12-30", "Sueldo", "Haberes Ualá Diciembre (est.)", 6500000, "INCOME"],

  // ── ENERO 2026 (estimado) ──
  ["2026-01-01", "Suscripción", "Spotify", 2700, "EXPENSE"],
  ["2026-01-01", "Suscripción", "YouTube Premium", 3700, "EXPENSE"],
  ["2026-01-01", "Suscripción", "ChatGPT", 27000, "EXPENSE"],
  ["2026-01-08", "Comida", "Supermercado", 90000, "EXPENSE"],
  ["2026-01-10", "Vivienda", "Alquiler depto", 880000, "EXPENSE"],
  ["2026-01-10", "Vivienda", "Expensas depto", 320000, "EXPENSE"],
  ["2026-01-10", "Vivienda", "Expensas cochera", 46000, "EXPENSE"],
  ["2026-01-10", "Servicios", "Internet + Cel/TV", 85000, "EXPENSE"],
  ["2026-01-10", "Servicios", "Luz", 25000, "EXPENSE"],
  ["2026-01-10", "Servicios", "Gas", 10000, "EXPENSE"],
  ["2026-01-10", "Salud", "Gym principal", 43000, "EXPENSE"],
  ["2026-01-10", "Salud", "Gym SportClub", 17000, "EXPENSE"],
  ["2026-01-10", "Salud", "Psicólogo (4 sesiones)", 115000, "EXPENSE"],
  ["2026-01-10", "Seguro auto", "Seguro mensual", 84000, "EXPENSE"],
  ["2026-01-15", "Comida", "Verdulería", 25000, "EXPENSE"],
  ["2026-01-15", "Comida", "Carnicería", 55000, "EXPENSE"],
  ["2026-01-18", "Joda/Social", "Salida", 80000, "EXPENSE"],
  ["2026-01-20", "Limpieza", "Limpieza de hogar", 36000, "EXPENSE"],
  ["2026-01-20", "Transporte", "Nafta", 90000, "EXPENSE"],
  ["2026-01-22", "Comida", "Supermercado", 85000, "EXPENSE"],
  ["2026-01-25", "Joda/Social", "Salida con amigos", 100000, "EXPENSE"],
  ["2026-01-29", "Sueldo", "Haberes Ualá Enero (est.)", 6700000, "INCOME"],

  // ── FEBRERO 2026 (estimado) ──
  ["2026-02-01", "Suscripción", "Spotify", 2800, "EXPENSE"],
  ["2026-02-01", "Suscripción", "YouTube Premium", 3800, "EXPENSE"],
  ["2026-02-01", "Suscripción", "ChatGPT", 28000, "EXPENSE"],
  ["2026-02-05", "Comida", "Supermercado", 90000, "EXPENSE"],
  ["2026-02-10", "Vivienda", "Alquiler depto", 900000, "EXPENSE"],
  ["2026-02-10", "Vivienda", "Expensas depto", 325000, "EXPENSE"],
  ["2026-02-10", "Vivienda", "Expensas cochera", 47000, "EXPENSE"],
  ["2026-02-10", "Servicios", "Internet + Cel/TV", 87000, "EXPENSE"],
  ["2026-02-10", "Servicios", "Luz", 26000, "EXPENSE"],
  ["2026-02-10", "Servicios", "Gas", 10000, "EXPENSE"],
  ["2026-02-10", "Salud", "Gym principal", 44000, "EXPENSE"],
  ["2026-02-10", "Salud", "Gym SportClub", 18000, "EXPENSE"],
  ["2026-02-10", "Salud", "Psicólogo (4 sesiones)", 116000, "EXPENSE"],
  ["2026-02-10", "Seguro auto", "Seguro mensual", 86000, "EXPENSE"],
  ["2026-02-15", "Comida", "Verdulería y carnicería", 70000, "EXPENSE"],
  ["2026-02-18", "Joda/Social", "Salida", 90000, "EXPENSE"],
  ["2026-02-20", "Limpieza", "Limpieza de hogar", 37000, "EXPENSE"],
  ["2026-02-20", "Transporte", "Nafta", 92000, "EXPENSE"],
  ["2026-02-22", "Comida", "Supermercado", 90000, "EXPENSE"],
  ["2026-02-26", "Sueldo", "Haberes Ualá Febrero (est.)", 6800000, "INCOME"],
];

// ─────────────────────────────────────────────
// HOLDINGS + SNAPSHOTS (del sheet Patrimonio)
// ─────────────────────────────────────────────
const SNAPSHOT_DATES = [
  "2025-11-06",
  "2025-11-16",
  "2025-11-27",
  "2025-12-12",
  "2025-12-18",
  "2025-12-30",
  "2026-01-13",
  "2026-01-29",
];

type HoldingDef = {
  platform: string;
  name: string;
  type: string;
  currency: "ARS" | "USD";
  snapshots: (number | null)[];
};

const HOLDINGS_SEED: HoldingDef[] = [
  {
    platform: "Supervielle",
    name: "USD",
    type: "USD_CASH",
    currency: "USD",
    snapshots: [5999.40, 6003.31, 6049.19, 6060.00, 6076.53, 6079.17, 6383.28, 6393.68],
  },
  {
    platform: "Supervielle",
    name: "ARS",
    type: "CUENTA_REMUNERADA",
    currency: "ARS",
    snapshots: [994170.04, 968890.86, 767493.10, 994490.46, 991657.97, 975931.66, 5893292.98, 8102019.53],
  },
  {
    platform: "Ualá",
    name: "IRápida",
    type: "FCI_ARS",
    currency: "ARS",
    snapshots: [207084.45, 208367.12, 209954.96, 181265.65, 622237.00, 1121328.30, 40660.74, 41046.07],
  },
  {
    platform: "Buenbit",
    name: "USDT",
    type: "USDT",
    currency: "USD",
    snapshots: [3326.96, 3426.96, 3526.96, 3626.96, 5563.28, 6575.92, 2630.95, 2552.74],
  },
  {
    platform: "Nexo",
    name: "USDT Earn",
    type: "USDT",
    currency: "USD",
    snapshots: [1284.61, 1286.73, 1468.69, 1779.49, 0, 0, 6118.38, 6112.39],
  },
  {
    platform: "Galicia",
    name: "USD",
    type: "USD_CASH",
    currency: "USD",
    snapshots: [655.94, 656.30, 806.82, 0, 0, 0, 0, 0],
  },
  {
    platform: "Galicia",
    name: "ARS",
    type: "CUENTA_REMUNERADA",
    currency: "ARS",
    snapshots: [0, 0, 5953716.23, 0, 0, 0, 0, 0],
  },
  {
    platform: "Galicia",
    name: "FIMA",
    type: "FCI_ARS",
    currency: "ARS",
    snapshots: [3472294.06, 1216076.17, 0, 576735.83, 978303.48, 1483051.20, 161008.25, 0],
  },
  {
    platform: "Ualá",
    name: "ARS",
    type: "CUENTA_REMUNERADA",
    currency: "ARS",
    snapshots: [953123.34, 419232.46, 203250.72, 957307.44, 994092.62, 1085814.63, 974243.41, 929542.21],
  },
  {
    platform: "Ualá",
    name: "USD",
    type: "USD_CASH",
    currency: "USD",
    snapshots: [0, 3.02, 5.00, 5.00, 1.00, 11.00, 32.05, 10.00],
  },
  {
    platform: "Ualá Inversiones",
    name: "USD",
    type: "FCI_USD",
    currency: "USD",
    snapshots: [1.42, 2.40, 2.97, 1.00, 0.50, 0.50, 5.00, 0],
  },
  {
    platform: "Ualá",
    name: "24/7",
    type: "CUENTA_REMUNERADA",
    currency: "ARS",
    snapshots: [13806.68, 500390.92, 504702.65, 383041.55, 382309.03, 2002981.39, 54336.52, 99815.43],
  },
  {
    platform: "Ualá Inversiones",
    name: "FCI ARS",
    type: "FCI_ARS",
    currency: "ARS",
    snapshots: [0, 14023.88, 14156.27, 14405.15, 14481.60, 14529.15, 14674.59, 14915.19],
  },
  {
    platform: "Ualá Inversiones",
    name: "FCI USD",
    type: "FCI_USD",
    currency: "USD",
    snapshots: [3.85, 4.88, 4.91, 5.95, 9.00, 9.03, 12.12, 17.35],
  },
  {
    platform: "Ualá Inversiones",
    name: "ABC",
    type: "ACCIONES_BONOS",
    currency: "ARS",
    snapshots: [143060.03, 139210.32, 144526.14, 244861.49, 248975.94, 302312.92, 408045.74, 524027.34],
  },
  {
    platform: "Mercado Pago",
    name: "ARS",
    type: "CUENTA_REMUNERADA",
    currency: "ARS",
    snapshots: [983002.39, 853284.64, 376422.52, 1412469.50, 2778064.96, 3812501.92, 2139992.34, 2910392.80],
  },
  {
    platform: "Mercado Pago",
    name: "USD",
    type: "USD_CASH",
    currency: "USD",
    snapshots: [0, 0, 0, 830.66, 1038.94, 1489.58, 1500.86, 2073.76],
  },
  {
    platform: "Cocos",
    name: "Reservas",
    type: "FCI_ARS",
    currency: "ARS",
    snapshots: [381040.86, 402883.49, 422914.65, 452333.36, 466604.08, 507150.10, 616594.47, 681993.30],
  },
];

// ─────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────
async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error("Falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env");
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: { users }, error } = await supabase.auth.admin.listUsers();
  if (error || !users?.length) throw new Error("No se encontró ningún usuario: " + error?.message);

  const userId = users[0].id;
  console.log(`✓ Usuario: ${users[0].email} (${userId})`);

  // ── Get/create ARS account ──
  let account = await prisma.account.findFirst({
    where: { userId, currency: "ARS", deletedAt: null },
  });
  if (!account) {
    account = await prisma.account.create({
      data: {
        userId,
        name: "Cuenta Principal",
        type: "CHECKING",
        currency: "ARS",
        balance: 0,
      },
    });
    console.log("✓ Cuenta ARS creada");
  } else {
    console.log("✓ Cuenta ARS existente");
  }

  // ── Insert transactions ──
  let txInserted = 0;
  for (const [dateStr, category, description, amount, type] of TX_EXCEL) {
    await prisma.transaction.create({
      data: {
        accountId: account.id,
        userId,
        amount,
        currency: "ARS",
        category,
        description,
        date: d(dateStr),
        type,
      },
    });
    txInserted++;
  }
  console.log(`✓ ${txInserted} transacciones importadas`);

  // ── Insert holdings + snapshots ──
  let holdingsInserted = 0;
  let snapshotsInserted = 0;

  for (const h of HOLDINGS_SEED) {
    const holding = await prisma.holding.create({
      data: {
        userId,
        platform: h.platform,
        name: h.name,
        type: h.type as any,
        currency: h.currency,
      },
    });
    holdingsInserted++;

    for (let i = 0; i < SNAPSHOT_DATES.length; i++) {
      const balance = h.snapshots[i];
      if (balance == null || balance === 0) continue;

      await prisma.holdingSnapshot.create({
        data: {
          holdingId: holding.id,
          userId,
          date: new Date(SNAPSHOT_DATES[i] + "T12:00:00"),
          balance,
        },
      });
      snapshotsInserted++;
    }
  }

  console.log(`✓ ${holdingsInserted} tenencias importadas`);
  console.log(`✓ ${snapshotsInserted} snapshots importados`);
  console.log("\n🎉 Seed completado exitosamente");
}

main()
  .catch((e) => {
    console.error("❌ Error:", e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
