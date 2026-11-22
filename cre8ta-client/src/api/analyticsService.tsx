import { apiClient } from "./client";
import { type UserRole } from "../types";

export type AnalyticsPeriod = "weekly" | "monthly" | "yearly";

export interface AnalyticsTrendPoint {
  label: string;
  value: number;
}

export interface AnalyticsSummary {
  reach?: string | number;
  reachDelta?: string;
  engagement?: string;
  engagementDelta?: string;
  submissions?: string | number;
  submissionsDelta?: string;
  collabs?: string | number;
  collabsDelta?: string;
}

export interface AnalyticsData {
  summary?: AnalyticsSummary;
  chartData?: AnalyticsTrendPoint[];
  demographics?: {
    age?: Record<string, number>;
    location?: Record<string, number>;
  };
}

export const analyticsService = {
  getDashboardAnalytics: async (
    role: UserRole | undefined,
    period: AnalyticsPeriod
  ): Promise<AnalyticsData> => {
    const endpoint =
      role === "creator"
        ? "/analytics/creator/dashboard"
        : role === "brand"
        ? "/analytics/brand/dashboard"
        : "/analytics/growth/metrics";

    const res = await apiClient<AnalyticsData | { data?: AnalyticsData }>(
      `${endpoint}?period=${period}`
    );

    if (res && "data" in res && res.data) {
      return res.data;
    }
    return (res as AnalyticsData) || {};
  },
};