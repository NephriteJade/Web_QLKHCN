import { api, API_ROUTES, cleanParams } from "@/lib/api";
import { toBackendRole } from "@/lib/roles";
import type { OverviewStatistics, Role } from "@/types";

export interface OverviewFilterParams {
  academicYear?: string;
  unit?: string;
  role?: Role | string;
  userId?: string;
}

export const statisticsApi = {
  overview: (filters: OverviewFilterParams = {}) => {
    const qs = cleanParams({
      academicYear: filters.academicYear,
      unit: filters.unit && filters.unit !== "all" ? filters.unit : undefined,
      role: filters.role ? toBackendRole(filters.role) : undefined,
      userId: filters.userId || undefined,
    });
    return api<OverviewStatistics>(
      `${API_ROUTES.dashboard.overview}${qs ? `?${qs}` : ""}`,
    );
  },
};
