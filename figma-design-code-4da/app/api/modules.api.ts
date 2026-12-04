import { api, API_ROUTES, cleanParams } from "@/lib/api";
import type { PageEnvelope, PermissionModuleKey } from "@/types";

export type AcademicModuleKey = Exclude<PermissionModuleKey, "accounts">;

export interface ModuleListParams {
  search?: string;
  filter?: string;
  offset?: number;
  limit?: number;
  guidanceType?: string;
  projectType?: string;
  role?: string;
  userId?: string;
}

function isProjectModule(moduleKey: AcademicModuleKey): boolean {
  return moduleKey === "student-research" || moduleKey === "lecturer-topics";
}

function isGuidanceModule(moduleKey: AcademicModuleKey): boolean {
  return moduleKey === "bachelor-guide" || moduleKey === "master-guide";
}

function projectTypeValue(moduleKey: AcademicModuleKey): string | undefined {
  if (moduleKey === "student-research") return "student_research";
  if (moduleKey === "lecturer-topics") return "lecturer_topic";
  return undefined;
}

function guidanceTypeValue(moduleKey: AcademicModuleKey): string | undefined {
  if (moduleKey === "bachelor-guide") return "bachelor";
  if (moduleKey === "master-guide") return "master";
  return undefined;
}

function collectionUrl(moduleKey: AcademicModuleKey): string {
  if (moduleKey === "courses") return API_ROUTES.courses.collection;
  if (isProjectModule(moduleKey)) return API_ROUTES.projects.collection;
  if (isGuidanceModule(moduleKey)) return API_ROUTES.guidance.collection;
  if (moduleKey === "publications") return API_ROUTES.publications.collection;
  if (moduleKey === "phd") return API_ROUTES.candidates.collection;
  if (moduleKey === "lecturer-info") return API_ROUTES.lecturers.profiles;
  if (moduleKey === "conference") return API_ROUTES.conferences.collection;
  return API_ROUTES.modules.collection(moduleKey);
}

function itemUrl(moduleKey: AcademicModuleKey, id: string): string {
  if (moduleKey === "courses") return API_ROUTES.courses.item(id);
  if (isProjectModule(moduleKey)) return API_ROUTES.projects.item(id);
  if (isGuidanceModule(moduleKey)) return API_ROUTES.guidance.item(id);
  if (moduleKey === "publications") return API_ROUTES.publications.item(id);
  if (moduleKey === "phd") return API_ROUTES.candidates.item(id);
  if (moduleKey === "lecturer-info") return API_ROUTES.lecturers.profileItem(id);
  if (moduleKey === "conference") return API_ROUTES.conferences.item(id);
  return API_ROUTES.modules.item(moduleKey, id);
}

function normalizePageResult<T>(
  res: PageEnvelope<T> | T[] | { items?: T[]; total?: number; data?: T[]; offset?: number; limit?: number },
): PageEnvelope<T> {
  if (Array.isArray(res)) {
    return { items: res, total: res.length, offset: 0, limit: res.length };
  }
  if (res && typeof res === "object") {
    const record = res as { items?: T[]; total?: number; data?: T[]; offset?: number; limit?: number };
    const items = record.items ?? record.data ?? [];
    const total = typeof record.total === "number" ? record.total : items.length;
    return {
      items,
      total,
      offset: typeof record.offset === "number" ? record.offset : 0,
      limit: typeof record.limit === "number" ? record.limit : items.length,
    };
  }
  return { items: [], total: 0, offset: 0, limit: 0 };
}

function normalizeSingleItem<T>(res: { item?: T; data?: T } | T): { item: T } {
  if (res && typeof res === "object") {
    if ("item" in res && res.item !== undefined) {
      return { item: res.item };
    }
    if ("data" in res && res.data !== undefined) {
      return { item: res.data };
    }
  }
  return { item: res as T };
}

export const modulesApi = {
  list: async <T>(
    moduleKey: AcademicModuleKey,
    params: ModuleListParams = {},
  ): Promise<PageEnvelope<T>> => {
    const mergedParams: Record<string, string | number | boolean | undefined> = {
      ...params,
    };

    if (isProjectModule(moduleKey)) {
      mergedParams.projectType = params.projectType ?? projectTypeValue(moduleKey);
    }

    if (isGuidanceModule(moduleKey)) {
      mergedParams.guidanceType =
        params.guidanceType ?? guidanceTypeValue(moduleKey);
    }

    const qs = cleanParams(mergedParams);
    const base = collectionUrl(moduleKey);
    const path = `${base}${qs ? `?${qs}` : ""}`;
    const res = await api<
      PageEnvelope<T> | T[] | { items?: T[]; total?: number; data?: T[] }
    >(path);
    return normalizePageResult<T>(res);
  },

  create: async <T>(
    moduleKey: AcademicModuleKey,
    payload: Record<string, unknown>,
  ) => {
    const bodyPayload: Record<string, unknown> = { ...payload };
    if (isProjectModule(moduleKey) && !bodyPayload.projectType) {
      bodyPayload.projectType = projectTypeValue(moduleKey);
    }
    if (isGuidanceModule(moduleKey) && !bodyPayload.guidanceType) {
      bodyPayload.guidanceType = guidanceTypeValue(moduleKey);
    }

    const res = await api<{ item?: T; data?: T } | T>(collectionUrl(moduleKey), {
      method: "POST",
      body: JSON.stringify(bodyPayload),
    });
    return normalizeSingleItem<T>(res);
  },

  update: async <T>(
    moduleKey: AcademicModuleKey,
    id: string,
    patch: Record<string, unknown>,
  ) => {
    const res = await api<{ item?: T; data?: T } | T>(itemUrl(moduleKey, id), {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    return normalizeSingleItem<T>(res);
  },

  remove: (moduleKey: AcademicModuleKey, id: string) =>
    api<void>(itemUrl(moduleKey, id), { method: "DELETE" }),

  submit: async <T>(moduleKey: AcademicModuleKey, id: string) => {
    const url = isProjectModule(moduleKey)
      ? API_ROUTES.projects.submit(id)
      : `${API_ROUTES.modules.item(moduleKey, id)}/submit`;
    const res = await api<{ item?: T; data?: T } | T>(url, { method: "POST" });
    return normalizeSingleItem<T>(res);
  },

  approve: async <T>(moduleKey: AcademicModuleKey, id: string) => {
    const res = await api<{ item?: T; data?: T } | T>(
      API_ROUTES.modules.approve(moduleKey, id),
      { method: "POST" },
    );
    return normalizeSingleItem<T>(res);
  },

  requestSupplement: async <T>(
    moduleKey: AcademicModuleKey,
    id: string,
    note: string,
  ) => {
    const res = await api<{ item?: T; data?: T } | T>(
      API_ROUTES.modules.supplement(moduleKey, id),
      {
        method: "POST",
        body: JSON.stringify({ note }),
      },
    );
    return normalizeSingleItem<T>(res);
  },

  registerConference: async <T>(id: string) => {
    const res = await api<{ item?: T; data?: T } | T>(
      API_ROUTES.conferences.register(id),
      { method: "POST" },
    );
    return normalizeSingleItem<T>(res);
  },
};