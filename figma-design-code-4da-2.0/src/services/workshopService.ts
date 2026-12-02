import { INITIAL_CONFERENCES } from "@src/mocks/dashboardData";
import { API_ENDPOINTS, apiRequest } from "@src/services/apiClient";
import type { ApiResponse, ConferenceRecord } from "@src/types";

export const workshopService = {
  async getWorkshops(
    token?: string,
  ): Promise<ApiResponse<ConferenceRecord[]>> {
    try {
      const res = await apiRequest<ConferenceRecord[]>(
        API_ENDPOINTS.workshops.list,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: INITIAL_CONFERENCES };
  },
};
