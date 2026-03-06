/**
 * normalize-categories.ts
 * Normaliza las categorías existentes en la DB.
 * Ejecutar con: npx tsx scripts/normalize-categories.ts
 */
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const NORMALIZE: Record<string, string> = {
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
  // Old INCOME lowercase
  sueldo: "Sueldo",
  honorarios: "Honorarios",
  alquiler_cobrado: "Alquiler cobrado",
  inversiones: "Inversiones",
  // Merge Joda/Social → Social
  "Joda/Social": "Social",
};

async function main() {
  let totalUpdated = 0;

  for (const [from, to] of Object.entries(NORMALIZE)) {
    const result = await prisma.transaction.updateMany({
      where: { category: from, deletedAt: null },
      data: { category: to },
    });
    if (result.count > 0) {
      console.log(`  "${from}" → "${to}": ${result.count} rows`);
      totalUpdated += result.count;
    }
  }

  console.log(`\n✓ Total actualizado: ${totalUpdated} transacciones`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e.message);
  process.exit(1);
});
