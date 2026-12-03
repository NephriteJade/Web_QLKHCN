import { defineEventHandler, getRouterParam, readBody } from "h3";
import { withProblemHandler } from "../../../../../common/api-error";
import type { RoleKey } from "../../../../../common/api-paths";
import type { EffectivePermissionMap } from "../../../../../security/rbac";
import { requireAuthenticatedRequest } from "../../../../../security/request-guard";
import { saveUserPermissions } from "../../../../../services/account.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const id = getRouterParam(event, "id") || "";
    const body = ((await readBody(event).catch(() => ({}))) || {}) as {
      role: RoleKey;
      modules: EffectivePermissionMap;
    };
    return saveUserPermissions(actor, id, body);
  }),
);
