import { defineEventHandler } from "h3";
import { withProblemHandler } from "../../../../../common/api-error";
import { getEffectivePermissions } from "../../../../../security/rbac";
import { requireAuthenticatedRequest } from "../../../../../security/request-guard";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    return getEffectivePermissions(actor.userId, actor.role);
  }),
);
