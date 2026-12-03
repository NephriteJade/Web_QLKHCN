import { api, API_ROUTES } from "@/lib/api";
import type { OverviewStatistics } from "@/types";

export const statisticsApi = {
  overview: () => api<OverviewStatistics>(API_ROUTES.statistics.overview),
};
