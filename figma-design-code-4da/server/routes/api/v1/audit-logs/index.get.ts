import { defineEventHandler, getQuery } from "h3";
import { withProblemHandler } from "../../../../common/api-error";
import { parseOffsetLimit, toPageEnvelope } from "../../../../common/pagination";
import { requirePermission } from "../../../../security/rbac";
import { requireAuthenticatedRequest } from "../../../../security/request-guard";
import { listAuditLogs } from "../../../../services/audit.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    await requirePermission(actor, "accounts", "edit");
    const items = await listAuditLogs(200);
    return toPageEnvelope(items, parseOffsetLimit(getQuery(event), 50, 200));
  }),
);
