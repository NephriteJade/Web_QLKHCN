import { defineEventHandler, readBody } from "h3";
import { withProblemHandler } from "../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../security/request-guard";
import { changeAuthenticatedPassword } from "../../../../services/auth.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const body = ((await readBody(event).catch(() => ({}))) || {}) as {
      currentPassword?: string;
      newPassword?: string;
    };
    await changeAuthenticatedPassword(
      event,
      actor,
      String(body.currentPassword || ""),
      String(body.newPassword || ""),
    );
    return { updated: true };
  }),
);
