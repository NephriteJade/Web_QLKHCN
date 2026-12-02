import {
  INITIAL_CERTIFICATES,
  INITIAL_PUBLICATIONS,
} from "@src/mocks/dashboardData";
import { API_ENDPOINTS, apiRequest } from "@src/services/apiClient";
import type {
  ApiResponse,
  CertificateRecord,
  PublicationRecord,
} from "@src/types";

export const publicationService = {
  async getPublications(
    token?: string,
  ): Promise<ApiResponse<PublicationRecord[]>> {
    try {
      const res = await apiRequest<PublicationRecord[]>(
        API_ENDPOINTS.publications.list,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: INITIAL_PUBLICATIONS };
  },

  async getCertificates(
    token?: string,
  ): Promise<ApiResponse<CertificateRecord[]>> {
    try {
      const res = await apiRequest<CertificateRecord[]>(
        API_ENDPOINTS.publications.certificates,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: INITIAL_CERTIFICATES };
  },
};
