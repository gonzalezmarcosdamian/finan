-- CreateEnum
CREATE TYPE "HoldingType" AS ENUM ('CUENTA_REMUNERADA', 'FCI_ARS', 'FCI_USD', 'USDT', 'USD_CASH', 'PLAZO_FIJO', 'OTRO');

-- CreateTable
CREATE TABLE "Holding" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "HoldingType" NOT NULL,
    "currency" "Currency" NOT NULL,
    "tna" DECIMAL(6,4),
    "maturityDate" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Holding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HoldingSnapshot" (
    "id" TEXT NOT NULL,
    "holdingId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "balance" DECIMAL(18,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HoldingSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Holding_userId_idx" ON "Holding"("userId");

-- CreateIndex
CREATE INDEX "HoldingSnapshot_userId_date_idx" ON "HoldingSnapshot"("userId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "HoldingSnapshot_holdingId_date_key" ON "HoldingSnapshot"("holdingId", "date");

-- AddForeignKey
ALTER TABLE "HoldingSnapshot" ADD CONSTRAINT "HoldingSnapshot_holdingId_fkey" FOREIGN KEY ("holdingId") REFERENCES "Holding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
