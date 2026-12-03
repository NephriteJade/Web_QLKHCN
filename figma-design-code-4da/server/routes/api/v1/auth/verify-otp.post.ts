import { defineEventHandler, readBody } from "h3";
import { ensureSeeded } from "../../../../bootstrap/seed";
import { withProblemHandler } from "../../../../common/api-error";
import { assertCsrfValid } from "../../../../security/csrf";
import { verifyPasswordResetOtp } from "../../../../services/auth.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    await ensureSeeded();
    assertCsrfValid(event);
    const body = ((await readBody(event).catch(() => ({}))) || {}) as {
      account?: string;
      otp?: string;
    };
    return verifyPasswordResetOtp(String(body.account || ""), String(body.otp || ""));
  }),
);
