-- AlterEnum
ALTER TYPE "HoldingType" ADD VALUE 'ACCIONES_BONOS';

-- AlterTable
ALTER TABLE "HoldingSnapshot" ADD COLUMN     "usdRate" DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "usdRate" DECIMAL(10,2);

-- CreateTable
CREATE TABLE "RecurringTransaction" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "TransactionType" NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" "Currency" NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "dayRule" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecurringTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RecurringTransaction_userId_idx" ON "RecurringTransaction"("userId");
