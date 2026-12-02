import {
  INITIAL_BACHELOR_THESES,
  INITIAL_COURSES,
  INITIAL_FACULTY_TOPICS,
  INITIAL_MASTER_THESES,
  INITIAL_PHD_CANDIDATES,
  INITIAL_STUDENT_RESEARCH,
} from "@src/mocks/dashboardData";
import { API_ENDPOINTS, apiRequest } from "@src/services/apiClient";
import type {
  ApiResponse,
  BachelorThesisRecord,
  CourseRow,
  FacultyTopicRecord,
  MasterThesisRecord,
  PhdCandidateRecord,
  StudentResearchRecord,
} from "@src/types";

export const researchService = {
  async getCourses(token?: string): Promise<ApiResponse<CourseRow[]>> {
    try {
      const res = await apiRequest<CourseRow[]>(API_ENDPOINTS.research.courses, {
        method: "GET",
        token,
      });
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: INITIAL_COURSES };
  },

  async getStudentResearch(
    token?: string,
  ): Promise<ApiResponse<StudentResearchRecord[]>> {
    try {
      const res = await apiRequest<StudentResearchRecord[]>(
        API_ENDPOINTS.research.studentResearch,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: INITIAL_STUDENT_RESEARCH };
  },

  async getFacultyTopics(
    token?: string,
  ): Promise<ApiResponse<FacultyTopicRecord[]>> {
    try {
      const res = await apiRequest<FacultyTopicRecord[]>(
        API_ENDPOINTS.research.facultyTopics,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: INITIAL_FACULTY_TOPICS };
  },

  async getMasterTheses(
    token?: string,
  ): Promise<ApiResponse<MasterThesisRecord[]>> {
    try {
      const res = await apiRequest<MasterThesisRecord[]>(
        API_ENDPOINTS.research.masterTheses,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: INITIAL_MASTER_THESES };
  },

  async getBachelorTheses(
    token?: string,
  ): Promise<ApiResponse<BachelorThesisRecord[]>> {
    try {
      const res = await apiRequest<BachelorThesisRecord[]>(
        API_ENDPOINTS.research.bachelorTheses,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: INITIAL_BACHELOR_THESES };
  },

  async getPhdCandidates(
    token?: string,
  ): Promise<ApiResponse<PhdCandidateRecord[]>> {
    try {
      const res = await apiRequest<PhdCandidateRecord[]>(
        API_ENDPOINTS.research.phdCandidates,
        { method: "GET", token },
      );
      if (res.success && Array.isArray(res.data)) return res;
    } catch {
      // fallback to mock data
    }
    return { success: true, data: INITIAL_PHD_CANDIDATES };
  },
};
