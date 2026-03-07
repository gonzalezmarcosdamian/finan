-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('PENDING', 'CONFIRMED');

-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "status" "TransactionStatus" NOT NULL DEFAULT 'CONFIRMED';

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "TransactionType" NOT NULL,
    "group" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HoldingBroker" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HoldingBroker_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HoldingProduct" (
    "id" TEXT NOT NULL,
    "brokerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "HoldingType" NOT NULL,
    "currency" "Currency" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HoldingProduct_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Category_userId_idx" ON "Category"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Category_userId_type_name_key" ON "Category"("userId", "type", "name");

-- CreateIndex
CREATE INDEX "HoldingBroker_userId_idx" ON "HoldingBroker"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "HoldingBroker_userId_name_key" ON "HoldingBroker"("userId", "name");

-- CreateIndex
CREATE INDEX "HoldingProduct_userId_idx" ON "HoldingProduct"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "HoldingProduct_brokerId_name_key" ON "HoldingProduct"("brokerId", "name");

-- AddForeignKey
ALTER TABLE "HoldingProduct" ADD CONSTRAINT "HoldingProduct_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "HoldingBroker"("id") ON DELETE CASCADE ON UPDATE CASCADE;
