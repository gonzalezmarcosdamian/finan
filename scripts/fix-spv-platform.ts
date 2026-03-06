/**
 * fix-spv-platform.ts
 * Renombra tenencias con nombre "SPV USD"/"SPV ARS" a plataforma Supervielle.
 * Ejecutar con: npx tsx scripts/fix-spv-platform.ts
 */
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const r1 = await prisma.holding.updateMany({
    where: { name: "SPV USD" },
    data: { platform: "Supervielle", name: "USD" },
  });
  const r2 = await prisma.holding.updateMany({
    where: { name: "SPV ARS" },
    data: { platform: "Supervielle", name: "ARS" },
  });
  console.log(`✓ SPV USD → Supervielle USD: ${r1.count} filas`);
  console.log(`✓ SPV ARS → Supervielle ARS: ${r2.count} filas`);
  console.log("\n✅ Listo");
}

main()
  .catch((e) => { console.error("❌ Error:", e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
