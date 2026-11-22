import { apiClient } from "./client";

export type TransactionStatus = "paid" | "pending";

export interface EarningsSummary {
  totalEarned?: number;
  thisMonth?: number;
  pending?: number;
  withdrawn?: number;
}

export interface Transaction {
  id: string | number;
  brandName: string;
  brandLogo?: string;
  campaignTitle: string;
  date: string;
  status: TransactionStatus;
  amount: number;
}

export interface EarningsResponse {
  summary?: EarningsSummary;
  transactions?: Transaction[];
}

export const paymentService = {
  getEarnings: () => apiClient<EarningsResponse>("/payments/earnings"),
};