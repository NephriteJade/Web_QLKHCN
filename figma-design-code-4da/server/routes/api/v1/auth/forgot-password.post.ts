import { defineEventHandler, readBody } from "h3";
import { ensureSeeded } from "../../../../bootstrap/seed";
import { withProblemHandler } from "../../../../common/api-error";
import { assertCsrfValid } from "../../../../security/csrf";
import { requestPasswordResetOtp } from "../../../../services/auth.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    await ensureSeeded();
    assertCsrfValid(event);
    const body = ((await readBody(event).catch(() => ({}))) || {}) as { account?: string };
    return requestPasswordResetOtp(String(body.account || ""));
  }),
);
