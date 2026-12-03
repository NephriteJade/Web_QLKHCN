import { defineEventHandler, getRouterParam } from "h3";
import { withProblemHandler } from "../../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../../security/request-guard";
import { markNotificationRead } from "../../../../../services/notification.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const id = getRouterParam(event, "id") || "";
    const item = await markNotificationRead(actor, id);
    return { item };
  }),
);
