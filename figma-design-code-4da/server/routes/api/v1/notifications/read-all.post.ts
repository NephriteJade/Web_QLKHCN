import { defineEventHandler } from "h3";
import { withProblemHandler } from "../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../security/request-guard";
import { markAllNotificationsRead } from "../../../../services/notification.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    await markAllNotificationsRead(actor);
    return { updated: true };
  }),
);
