export type Currency = "ARS" | "USD" | "BTC" | "ETH";

export type Plan = "FREE" | "PREMIUM";

export type HouseholdRole = "ADMIN" | "MEMBER" | "VIEWER";

export type AccountType = "CHECKING" | "SAVINGS" | "INVESTMENT" | "CRYPTO" | "CASH";

export type AssetType = "PROPERTY" | "VEHICLE" | "OTHER";

export type LiabilityType = "MORTGAGE" | "RENT" | "LOAN" | "OTHER";

export type TransactionType = "INCOME" | "EXPENSE";

export type BudgetPeriod = "MONTHLY" | "YEARLY";

export type InvestmentType = "STOCK" | "CEDEAR" | "MUTUAL_FUND" | "CRYPTO" | "OTHER";

export type SubscriptionStatus = "ACTIVE" | "CANCELED" | "PAST_DUE";

export interface MonetaryAmount {
  amount: number;
  currency: Currency;
}

export interface NetWorthByCurrency {
  ARS: number;
  USD: number;
  BTC: number;
  ETH: number;
}
