import { api, API_ROUTES, cleanParams } from "@/lib/api";
import { toBackendRole } from "@/lib/roles";
import type { OverviewStatistics, Role } from "@/types";

export interface OverviewFilterParams {
  academicYear?: string;
  unit?: string;
  role?: Role | string;
  userId?: string;
}

const FIELD_LABEL_MAP: Record<string, string> = {
  "Kỹ thuật và công nghệ": "fieldTech",
  "Khoa học môi trường": "fieldEnv",
  "Kinh tế & Quản trị": "fieldEcon",
  "Khoa học xã hội & Nhân văn": "fieldSocial",
};

const SEMESTER_LABEL_MAP: Record<string, string> = {
  "Học kỳ 1 · 23-24": "sem1_2324",
  "Học kỳ 2 · 23-24": "sem2_2324",
  "Học kỳ 1 · 24-25": "sem1_2425",
  "Học kỳ 2 · 24-25": "sem2_2425",
};

function normalizeOverview(raw: unknown): OverviewStatistics {
  const rec = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  if ("topicsTotal" in rec && Array.isArray(rec.fieldDistribution)) {
    return rec as unknown as OverviewStatistics;
  }

  const rawFields = rec.fieldDistribution;
  let fieldDistribution: OverviewStatistics["fieldDistribution"] = [];
  if (Array.isArray(rawFields)) {
    fieldDistribution = rawFields.map((entry) => {
      const item = (entry && typeof entry === "object" ? entry : {}) as Record<string, unknown>;
      const label = String(item.label ?? "");
      return {
        label: FIELD_LABEL_MAP[label] ?? label,
        count: Number(item.count ?? 0),
        percent: Number(item.percent ?? 0),
      };
    });
  } else {
    const fieldEntries =
      rawFields && typeof rawFields === "object"
        ? Object.entries(rawFields as Record<string, number>)
        : [];
    const fieldTotal = Math.max(
      1,
      fieldEntries.reduce((sum, [, count]) => sum + Number(count || 0), 0),
    );
    fieldDistribution = fieldEntries.map(([label, count]) => ({
      label: FIELD_LABEL_MAP[label] ?? label,
      count: Number(count || 0),
      percent: Math.round((Number(count || 0) / fieldTotal) * 100),
    }));
  }

  const rawSeries = rec.semesterPublications ?? rec.publicationSeries;
  const publicationSeries = Array.isArray(rawSeries)
    ? rawSeries.map((entry) => {
        const item = (entry && typeof entry === "object" ? entry : {}) as Record<string, unknown>;
        const label = String(item.label ?? "");
        return {
          label: SEMESTER_LABEL_MAP[label] ?? label,
          international: Number(item.international ?? 0),
          domestic: Number(item.domestic ?? 0),
        };
      })
    : rawSeries && typeof rawSeries === "object"
      ? Object.entries(rawSeries as Record<string, Record<string, number>>).map(
          ([label, counts]) => ({
            label: SEMESTER_LABEL_MAP[label] ?? label,
            international: Number(counts?.["Quốc tế"] ?? counts?.international ?? 0),
            domestic: Number(counts?.["Trong nước"] ?? counts?.domestic ?? 0),
          }),
        )
      : [];

  return {
    topicsTotal: Number(rec.topicsTotal ?? rec.totalResearchProjects ?? 0),
    publicationsTotal: Number(
      rec.publicationsTotal ?? rec.totalScientificPublications ?? 0,
    ),
    advisingTotal: Number(rec.advisingTotal ?? rec.totalGuidanceActivities ?? 0),
    conferencesTotal: Number(
      rec.conferencesTotal ?? rec.totalInternationalConferences ?? 0,
    ),
    fieldDistribution,
    publicationSeries,
  };
}

export const statisticsApi = {
  overview: async (filters: OverviewFilterParams = {}) => {
    const qs = cleanParams({
      academicYear: filters.academicYear,
      unit: filters.unit && filters.unit !== "all" ? filters.unit : undefined,
      role: filters.role ? toBackendRole(filters.role) : undefined,
      userId: filters.userId || undefined,
    });
    const raw = await api<unknown>(
      `${API_ROUTES.dashboard.overview}${qs ? `?${qs}` : ""}`,
    );
    return normalizeOverview(raw);
  },
};
