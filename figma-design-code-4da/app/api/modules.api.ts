import { api, API_ROUTES, cleanParams } from "@/lib/api";
import type { PageEnvelope, PermissionModuleKey } from "@/types";

export type AcademicModuleKey = Exclude<PermissionModuleKey, "accounts">;

export const modulesApi = {
  list: <T>(
    moduleKey: AcademicModuleKey,
    params: { search?: string; filter?: string; offset?: number; limit?: number } = {},
  ) => {
    const qs = cleanParams(params);
    const path = `${API_ROUTES.modules.collection(moduleKey)}${qs ? `?${qs}` : ""}`;
    return api<PageEnvelope<T>>(path);
  },
  create: <T>(moduleKey: AcademicModuleKey, payload: Record<string, unknown>) =>
    api<{ item: T }>(API_ROUTES.modules.collection(moduleKey), {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: <T>(
    moduleKey: AcademicModuleKey,
    id: string,
    patch: Record<string, unknown>,
  ) =>
    api<{ item: T }>(API_ROUTES.modules.item(moduleKey, id), {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  remove: (moduleKey: AcademicModuleKey, id: string) =>
    api<void>(API_ROUTES.modules.item(moduleKey, id), { method: "DELETE" }),
  approve: <T>(moduleKey: AcademicModuleKey, id: string) =>
    api<{ item: T }>(API_ROUTES.modules.approve(moduleKey, id), { method: "POST" }),
  requestSupplement: <T>(
    moduleKey: AcademicModuleKey,
    id: string,
    note: string,
  ) =>
    api<{ item: T }>(API_ROUTES.modules.supplement(moduleKey, id), {
      method: "POST",
      body: JSON.stringify({ note }),
    }),
};
