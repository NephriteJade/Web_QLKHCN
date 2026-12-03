import { defineEventHandler, readBody } from "h3";
import { ensureSeeded } from "../../../../bootstrap/seed";
import { withProblemHandler } from "../../../../common/api-error";
import { assertCsrfValid } from "../../../../security/csrf";
import { completePasswordReset } from "../../../../services/auth.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    await ensureSeeded();
    assertCsrfValid(event);
    const body = ((await readBody(event).catch(() => ({}))) || {}) as {
      account?: string;
      resetToken?: string;
      newPassword?: string;
    };
    await completePasswordReset({
      account: String(body.account || ""),
      resetToken: String(body.resetToken || ""),
      newPassword: String(body.newPassword || ""),
    });
    return { updated: true };
  }),
);
