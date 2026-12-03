import { defineEventHandler, setResponseStatus } from "h3";
import { withProblemHandler } from "../../../../common/api-error";
import { assertCsrfValid } from "../../../../security/csrf";
import { resolveActor } from "../../../../security/session";
import { logoutSession } from "../../../../services/auth.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    assertCsrfValid(event);
    const actor = await resolveActor(event).catch(() => null);
    await logoutSession(event, actor?.sessionId);
    setResponseStatus(event, 204);
    return null;
  }),
);
