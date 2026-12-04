import { api, API_ROUTES, cleanParams } from "@/lib/api";
import type { OverviewStatistics } from "@/types";

export interface DashboardTaskItem {
  id: string;
  title?: string;
  taskName?: string;
  description?: string;
  dueDate?: string;
  deadline?: string;
  status?: string;
  moduleKey?: string;
  managementModule?: string;
  targetId?: string;
}

export interface OverviewQueryParams {
  role?: string;
  userId?: string;
  academicYear?: string;
  unit?: string;
}

export const statisticsApi = {
  overview: async (params?: OverviewQueryParams) => {
    const qs = cleanParams({
      role: params?.role,
      userId: params?.userId,
      academicYear: params?.academicYear,
      unit: params?.unit,
    });
    const url = `${API_ROUTES.dashboard.overview}${qs ? `?${qs}` : ""}`;
    try {
      return await api<OverviewStatistics>(url);
    } catch {
      return api<OverviewStatistics>(API_ROUTES.statistics.overview);
    }
  },
  tasks: async (params?: OverviewQueryParams) => {
    const qs = cleanParams({
      role: params?.role,
      userId: params?.userId,
      academicYear: params?.academicYear,
      unit: params?.unit,
    });
    const url = `${API_ROUTES.dashboard.tasks}${qs ? `?${qs}` : ""}`;
    const res = await api<DashboardTaskItem[] | { items?: DashboardTaskItem[] }>(url);
    if (Array.isArray(res)) return res;
    return res?.items ?? [];
  },
};