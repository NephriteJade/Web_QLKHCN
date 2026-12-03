import { defineEventHandler, readBody } from "h3";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../../../../../db";
import { withProblemHandler, ApiException } from "../../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../../security/request-guard";
import { toAuthUserDto } from "../../../../../services/auth.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const body = ((await readBody(event).catch(() => ({}))) || {}) as {
      fullName?: string;
      email?: string;
      phone?: string;
      department?: string;
    };
    const db = getDb();
    const [updated] = await db
      .update(schema.users)
      .set({
        fullName: body.fullName?.trim() || actor.fullName,
        email: body.email?.trim().toLowerCase() || actor.email,
        phone: body.phone !== undefined ? String(body.phone) : actor.phone,
        department: body.department !== undefined ? String(body.department) : actor.department,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schema.users.id, actor.userId))
      .returning();

    if (!updated) {
      throw new ApiException(500, "INTERNAL_ERROR", "Failed to update profile.");
    }

    return { user: await toAuthUserDto(updated) };
  }),
);
