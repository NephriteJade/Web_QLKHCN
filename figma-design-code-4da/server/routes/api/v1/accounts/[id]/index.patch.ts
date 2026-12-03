import { defineEventHandler, getRouterParam, readBody } from "h3";
import { withProblemHandler } from "../../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../../security/request-guard";
import { updateAccount } from "../../../../../services/account.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const id = getRouterParam(event, "id") || "";
    const body = ((await readBody(event).catch(() => ({}))) || {}) as Record<string, any>;
    const item = await updateAccount(actor, id, body);
    return { item };
  }),
);
