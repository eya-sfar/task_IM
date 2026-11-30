
import api from "./api";
import type { AnalyticsResponse } from "../types/analytics";

export const analyticsService = {
  async getOverview(): Promise<AnalyticsResponse> {
    const response = await api.get<AnalyticsResponse>(
      "/analytics/overview"
    );

    return response.data;
  },
};
