import { defineEventHandler, readBody } from "h3";
import { ensureSeeded } from "../../../../bootstrap/seed";
import { withProblemHandler } from "../../../../common/api-error";
import type { RoleKey } from "../../../../common/api-paths";
import { assertCsrfValid } from "../../../../security/csrf";
import { loginWithCredentials } from "../../../../services/auth.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    await ensureSeeded();
    assertCsrfValid(event);
    const body = ((await readBody(event).catch(() => ({}))) || {}) as {
      role?: RoleKey;
      username?: string;
      password?: string;
    };
    const user = await loginWithCredentials(event, {
      role: body.role,
      username: String(body.username || ""),
      password: String(body.password || ""),
    });
    return { user };
  }),
);
