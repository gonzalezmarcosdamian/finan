import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const updates: Array<[string, string]> = [
    ["Honorarios", "Honorarios por servicios"],
    ["Honorarios / Freelance", "Honorarios por servicios"],
    ["Alquiler cobrado", "Otros"],
    ["Inversiones", "Otros"],
  ];
  let total = 0;
  for (const [from, to] of updates) {
    const r = await prisma.transaction.updateMany({
      where: { category: from, deletedAt: null },
      data: { category: to },
    });
    if (r.count > 0) console.log(`  "${from}" → "${to}": ${r.count} filas`);
    total += r.count;
  }
  console.log(`\n✓ Total: ${total} transacciones actualizadas`);
}

main()
  .catch((e) => { console.error("Error:", e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
