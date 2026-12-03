import { defineEventHandler } from "h3";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../../../../db";
import { ApiException, withProblemHandler } from "../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../security/request-guard";
import { toAuthUserDto } from "../../../../services/auth.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const db = getDb();
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, actor.userId));
    if (!user) {
      throw new ApiException(401, "UNAUTHORIZED", "Account no longer exists.");
    }
    return { user: await toAuthUserDto(user) };
  }),
);
