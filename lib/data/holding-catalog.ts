import { prisma } from "@/lib/prisma";

export async function getBrokers(userId: string) {
  return prisma.holdingBroker.findMany({
    where: { userId, isActive: true },
    orderBy: { name: "asc" },
    include: {
      products: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
  });
}

export type BrokerWithProducts = Awaited<ReturnType<typeof getBrokers>>[number];
export type BrokerProduct = BrokerWithProducts["products"][number];

export const DEFAULT_BROKERS: Array<{
  name: string;
  products: Array<{ name: string; type: string; currency: string }>;
}> = [
  {
    name: "Supervielle",
    products: [
      { name: "ARS", type: "CUENTA_REMUNERADA", currency: "ARS" },
      { name: "USD", type: "USD_CASH", currency: "USD" },
    ],
  },
  {
    name: "IOL",
    products: [
      { name: "Cuenta ARS", type: "CUENTA_REMUNERADA", currency: "ARS" },
      { name: "FCI Pesos", type: "FCI_ARS", currency: "ARS" },
      { name: "FCI Dólar", type: "FCI_USD", currency: "USD" },
      { name: "Acc/Bonos/CEDEARs", type: "ACCIONES_BONOS", currency: "ARS" },
    ],
  },
  {
    name: "Cocos",
    products: [
      { name: "Cuenta ARS", type: "CUENTA_REMUNERADA", currency: "ARS" },
      { name: "FCI Pesos", type: "FCI_ARS", currency: "ARS" },
      { name: "FCI Dólar", type: "FCI_USD", currency: "USD" },
    ],
  },
  {
    name: "Lemon",
    products: [
      { name: "USDT", type: "USDT", currency: "USD" },
      { name: "ARS", type: "CUENTA_REMUNERADA", currency: "ARS" },
    ],
  },
  {
    name: "Mercado Pago",
    products: [
      { name: "Cuenta ARS", type: "CUENTA_REMUNERADA", currency: "ARS" },
    ],
  },
  {
    name: "Efectivo",
    products: [
      { name: "ARS", type: "OTRO", currency: "ARS" },
      { name: "USD", type: "USD_CASH", currency: "USD" },
    ],
  },
  {
    name: "Balanz",
    products: [
      { name: "Cuenta ARS", type: "CUENTA_REMUNERADA", currency: "ARS" },
      { name: "FCI Pesos", type: "FCI_ARS", currency: "ARS" },
      { name: "FCI Dólar", type: "FCI_USD", currency: "USD" },
      { name: "Acc/Bonos/CEDEARs", type: "ACCIONES_BONOS", currency: "ARS" },
    ],
  },
];
