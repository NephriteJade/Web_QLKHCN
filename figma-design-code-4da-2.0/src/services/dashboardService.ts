import {
  INITIAL_ACCOUNTS,
  INITIAL_BACHELOR_THESES,
  INITIAL_CONFERENCES,
  INITIAL_FACULTY_PROFILES,
  INITIAL_FACULTY_TOPICS,
  INITIAL_MASTER_THESES,
  INITIAL_PHD_CANDIDATES,
  INITIAL_PUBLICATIONS,
  OVERVIEW_TASKS,
} from "@src/mocks/dashboardData";
import { API_ENDPOINTS, apiRequest } from "@src/services/apiClient";
import type {
  AccountRecord,
  ApiResponse,
  DashboardStats,
  FacultyProfileRecord,
  OverviewTask,
} from "@src/types";
import { computeDashboardStats } from "@src/utils/statistics";

export const dashboardService = {
  async getStats(token?: string): Promise<ApiResponse<DashboardStats>> {
    try {
      const res = await apiRequest<DashboardStats>(
        API_ENDPOINTS.dashboard.stats,
        { method: "GET", token },
      );
      if (res.success && res.data) return res;
    } catch {
      // fallback to computed mock stats
    }
    return {
      success: true,
      data: computeDashboardStats({
        facultyTopics: INITIAL_FACULTY_TOPICS,
        publications: INITIAL_PUBLICATIONS,
        masterTheses: INITIAL_MASTER_THESES,
        bachelorTheses: INITIAL_BACHELOR_THESES,
        phdCandidates: INITIAL_PHD_CANDIDATES,
        conferences: INITIAL_CONFERENCES,
      }),
    };
  },

  async getOverviewTasks(token?: string): Promise<ApiResponse<OverviewTask[]>> {
    try {
      const res = await apiRequest<OverviewTask[]>(
        API_ENDPOINTS.dashboard.overviewTasks,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: OVERVIEW_TASKS };
  },

  async getFacultyProfiles(
    token?: string,
  ): Promise<ApiResponse<FacultyProfileRecord[]>> {
    try {
      const res = await apiRequest<FacultyProfileRecord[]>(
        API_ENDPOINTS.users.lecturers,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: INITIAL_FACULTY_PROFILES };
  },

  async getAccounts(token?: string): Promise<ApiResponse<AccountRecord[]>> {
    try {
      const res = await apiRequest<AccountRecord[]>(
        API_ENDPOINTS.users.accounts,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: INITIAL_ACCOUNTS };
  },
};
