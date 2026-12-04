import { api, API_ROUTES, cleanParams } from "@/lib/api";
import type {
  AccountRecord,
  EffectivePermissionsResponse,
  PageEnvelope,
  Role,
  RolePermissionMap,
} from "@/types";

export const accountsApi = {
  list: (
    params: {
      search?: string;
      filter?: string;
      role?: string;
      offset?: number;
      limit?: number;
    } = {},
  ) => {
    const qs = cleanParams(params);
    return api<PageEnvelope<AccountRecord>>(
      `${API_ROUTES.users.list}${qs ? `?${qs}` : ""}`,
    );
  },
  create: (payload: Record<string, unknown>) =>
    api<{ item: AccountRecord }>(API_ROUTES.users.list, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: string, patch: Record<string, unknown>) =>
    api<{ item: AccountRecord }>(API_ROUTES.users.detail(id), {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  remove: (id: string) =>
    api<void>(API_ROUTES.users.detail(id), { method: "DELETE" }),
  getPermissions: (id: string) =>
    api<EffectivePermissionsResponse>(API_ROUTES.users.permissions(id)),
  savePermissions: (
    id: string,
    payload: { role: Role; modules: RolePermissionMap },
  ) =>
    api<EffectivePermissionsResponse>(API_ROUTES.users.permissions(id), {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};