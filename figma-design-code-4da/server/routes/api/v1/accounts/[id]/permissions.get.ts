import { defineEventHandler, getRouterParam } from "h3";
import { getDb, schema } from "../../../../../db";
import { throwResourceNotFound, withProblemHandler } from "../../../../../common/api-error";
import type { RoleKey } from "../../../../../common/api-paths";
import { getEffectivePermissions, requirePermission } from "../../../../../security/rbac";
import { requireAuthenticatedRequest } from "../../../../../security/request-guard";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    await requirePermission(actor, "accounts", "edit");
    const id = getRouterParam(event, "id") || "";
    const db = getDb();
    const all = await db.select().from(schema.users);
    const target = all.find((u) => u.id === id || u.stt === id);
    if (!target) {
      throwResourceNotFound(actor.role, "Account");
    }
    return getEffectivePermissions(target.id, target.role as RoleKey);
  }),
);
