import { api, API_ROUTES, cleanParams, unwrapPage } from "@/lib/api";
import type { PageEnvelope, PermissionModuleKey } from "@/types";
import { normalizeModuleRecord, toModulePayload } from "./module-adapters";

export type AcademicModuleKey = Exclude<PermissionModuleKey, "accounts">;

type HttpMethod = "PUT" | "PATCH";

interface ResourceSpec {
  /** Đường dẫn collection SRS (`/courses`, `/publications`, ...). */
  collection: string;
  /** Đường dẫn item SRS. */
  item: (id: string) => string;
  /** SRS dùng PUT cho cập nhật; các module cũ dùng PATCH. */
  updateMethod: HttpMethod;
  /** Một số endpoint SRS gộp 2 tab qua query/body type. */
  typeParam?: { key: string; value: string };
}

/**
 * Ánh xạ moduleKey của FE sang endpoint REST thật trong SRS V3.0.
 * Module `phd` dùng `/candidates`; các module chưa có endpoint riêng
 * giữ đường dẫn `/modules/:moduleKey`.
 */
const RESOURCE_SPECS: Partial<Record<AcademicModuleKey, ResourceSpec>> = {
  overview: {
    collection: API_ROUTES.dashboard.tasks,
    item: API_ROUTES.dashboard.task,
    updateMethod: "PUT",
  },
  courses: {
    collection: API_ROUTES.resources.courses,
    item: API_ROUTES.resources.course,
    updateMethod: "PUT",
  },
  publications: {
    collection: API_ROUTES.resources.publications,
    item: API_ROUTES.resources.publication,
    updateMethod: "PUT",
  },
  conference: {
    collection: API_ROUTES.resources.conferences,
    item: API_ROUTES.resources.conference,
    updateMethod: "PUT",
  },
  "lecturer-info": {
    collection: API_ROUTES.resources.lecturerProfiles,
    item: API_ROUTES.resources.lecturerProfile,
    updateMethod: "PUT",
  },
  "student-research": {
    collection: API_ROUTES.resources.projects,
    item: API_ROUTES.resources.project,
    updateMethod: "PUT",
    typeParam: { key: "projectType", value: "NCKH Sinh viên" },
  },
  "lecturer-topics": {
    collection: API_ROUTES.resources.projects,
    item: API_ROUTES.resources.project,
    updateMethod: "PUT",
    typeParam: { key: "projectType", value: "Đề tài cấp Trường/Cơ sở" },
  },
  "master-guide": {
    collection: API_ROUTES.resources.guidance,
    item: API_ROUTES.resources.guidanceItem,
    updateMethod: "PUT",
    typeParam: { key: "guidanceType", value: "Hướng dẫn Cao học" },
  },
  "bachelor-guide": {
    collection: API_ROUTES.resources.guidance,
    item: API_ROUTES.resources.guidanceItem,
    updateMethod: "PUT",
    typeParam: { key: "guidanceType", value: "Hướng dẫn Đại học" },
  },
  phd: {
    collection: API_ROUTES.resources.candidates,
    item: API_ROUTES.resources.candidate,
    updateMethod: "PUT",
  },
};

function specFor(moduleKey: AcademicModuleKey): ResourceSpec | undefined {
  return RESOURCE_SPECS[moduleKey];
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function listParams(params: {
  search?: string;
  filter?: string;
  offset?: number;
  limit?: number;
}): Record<string, string | number | boolean | undefined> {
  const offset = params.offset ?? 0;
  const limit = params.limit ?? 200;
  return {
    ...params,
    // Spring Page dùng page/size; local API dùng offset/limit.
    page: Math.floor(offset / Math.max(1, limit)),
    size: limit,
    // Một số DTO lọc dùng keyword thay vì search.
    keyword: params.search,
    status: params.filter && params.filter !== "all" ? params.filter : undefined,
  };
}

function withTypeQuery(
  spec: ResourceSpec,
  params: {
    search?: string;
    filter?: string;
    offset?: number;
    limit?: number;
  },
): string {
  const qs = cleanParams({
    ...listParams(params),
    ...(spec.typeParam ? { [spec.typeParam.key]: spec.typeParam.value } : {}),
  });
  return qs ? `${spec.collection}?${qs}` : spec.collection;
}

function extractItem(
  moduleKey: AcademicModuleKey,
  response: unknown,
  fallback: Record<string, unknown>,
): Record<string, unknown> {
  const record = asRecord(response);
  const item = record?.item ?? record?.data ?? response;
  const resolved = asRecord(item) ?? fallback;
  return normalizeModuleRecord(moduleKey, resolved, 0);
}

function normalizeKey(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function matchesModuleType(moduleKey: AcademicModuleKey, item: Record<string, unknown>): boolean {
  if (moduleKey === "bachelor-guide" || moduleKey === "master-guide") {
    const raw = normalizeKey(item.guidanceType);
    if (!raw) return true;
    const isBachelor = raw.includes("dai hoc") || raw.includes("bachelor") || raw.includes("cu nhan");
    const isMaster = raw.includes("cao hoc") || raw.includes("master") || raw.includes("thac si");
    if (moduleKey === "bachelor-guide" && isMaster && !isBachelor) return false;
    if (moduleKey === "master-guide" && isBachelor && !isMaster) return false;
  }
  if (moduleKey === "student-research" || moduleKey === "lecturer-topics") {
    const raw = normalizeKey(item.projectType);
    if (!raw) return true;
    const isStudent = raw.includes("sinh vien") || raw.includes("student");
    const isLecturer =
      raw.includes("giang vien") ||
      raw.includes("cap truong") ||
      raw.includes("co so") ||
      raw.includes("lecturer") ||
      raw.includes("hop tac quoc te");
    if (moduleKey === "student-research" && isLecturer && !isStudent) return false;
    if (moduleKey === "lecturer-topics" && isStudent && !isLecturer) return false;
  }
  return true;
}

export const modulesApi = {
  list: async <T>(
    moduleKey: AcademicModuleKey,
    params: { search?: string; filter?: string; offset?: number; limit?: number } = {},
  ): Promise<PageEnvelope<T>> => {
    const spec = specFor(moduleKey);
    const path = spec
      ? withTypeQuery(spec, params)
      : (() => {
          const qs = cleanParams(listParams(params));
          return `${API_ROUTES.modules.collection(moduleKey)}${qs ? `?${qs}` : ""}`;
        })();

    const rawPage = await api<unknown>(path);
    const page = unwrapPage<unknown>(rawPage);
    const normalizedItems = page.items
      .map((item, index) => normalizeModuleRecord(moduleKey, item, index))
      .filter((item) => matchesModuleType(moduleKey, item));
    return {
      ...page,
      total: normalizedItems.length === page.items.length ? page.total : normalizedItems.length,
      items: normalizedItems as T[],
    };
  },

  create: async <T>(
    moduleKey: AcademicModuleKey,
    payload: Record<string, unknown>,
  ): Promise<{ item: T }> => {
    const spec = specFor(moduleKey);
    const body = toModulePayload(moduleKey, payload);
    if (spec?.typeParam) body[spec.typeParam.key] = spec.typeParam.value;

    const raw = await api<unknown>(
      spec ? spec.collection : API_ROUTES.modules.collection(moduleKey),
      {
        method: "POST",
        body: JSON.stringify(body),
      },
    );
    return {
      item: extractItem(moduleKey, raw, { ...body, id: body.id }) as T,
    };
  },

  update: async <T>(
    moduleKey: AcademicModuleKey,
    id: string,
    patch: Record<string, unknown>,
  ): Promise<{ item: T }> => {
    const spec = specFor(moduleKey);
    const body = toModulePayload(moduleKey, patch);
    if (spec?.typeParam && body[spec.typeParam.key] === undefined) {
      body[spec.typeParam.key] = spec.typeParam.value;
    }

    const raw = await api<unknown>(
      spec ? spec.item(id) : API_ROUTES.modules.item(moduleKey, id),
      {
        method: spec?.updateMethod ?? "PATCH",
        body: JSON.stringify(body),
      },
    );
    return {
      item: extractItem(moduleKey, raw, { ...body, id, stt: patch.stt }) as T,
    };
  },

  remove: (moduleKey: AcademicModuleKey, id: string) => {
    const spec = specFor(moduleKey);
    return spec
      ? api<void>(spec.item(id), { method: "DELETE" })
      : api<void>(API_ROUTES.modules.item(moduleKey, id), { method: "DELETE" });
  },

  submitProject: <T>(id: string, moduleKey: AcademicModuleKey = "student-research") => {
    const spec = specFor(moduleKey);
    return api<unknown>(API_ROUTES.resources.projectSubmit(id), {
      method: "POST",
      body: JSON.stringify(
        spec?.typeParam ? { [spec.typeParam.key]: spec.typeParam.value } : {},
      ),
    }).then((raw) => ({
      item: extractItem(moduleKey, raw, { id }) as T,
    }));
  },

  approve: <T>(moduleKey: AcademicModuleKey, id: string) => {
    // SRS dùng POST /projects/{id}/submit cho quy trình nộp đề tài.
    if (moduleKey === "student-research" || moduleKey === "lecturer-topics") {
      return modulesApi.submitProject<T>(id, moduleKey);
    }
    return api<unknown>(API_ROUTES.modules.approve(moduleKey, id), {
      method: "POST",
    }).then((raw) => ({ item: extractItem(moduleKey, raw, { id }) as T }));
  },

  requestSupplement: <T>(moduleKey: AcademicModuleKey, id: string, note: string) =>
    api<unknown>(API_ROUTES.modules.supplement(moduleKey, id), {
      method: "POST",
      body: JSON.stringify({ note }),
    }).then((raw) => ({ item: extractItem(moduleKey, raw, { id, notes: note }) as T })),

  /** Cập nhật trạng thái đăng ký tham dự hội thảo qua API Backend. */
  setConferenceRegistration: <T>(id: string, registrationStatus: string) =>
    api<unknown>(API_ROUTES.resources.conference(id), {
      method: "PUT",
      body: JSON.stringify({
        registrationStatus,
        participationStatus: registrationStatus,
      }),
    }).then((raw) => ({
      item: extractItem("conference", raw, { id, registrationStatus }) as T,
    })),
};
