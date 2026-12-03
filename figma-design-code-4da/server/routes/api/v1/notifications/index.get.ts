import { defineEventHandler } from "h3";
import { withProblemHandler } from "../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../security/request-guard";
import { listNotificationsForActor } from "../../../../services/notification.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const items = await listNotificationsForActor(actor);
    return { items, unreadCount: items.filter((n) => !n.read).length };
  }),
);
