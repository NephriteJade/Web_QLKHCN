import { defineEventHandler, readBody, setResponseStatus } from "h3";
import { withProblemHandler } from "../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../security/request-guard";
import { createAccount } from "../../../../services/account.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const body = ((await readBody(event).catch(() => ({}))) || {}) as {
      unit?: string;
      code?: string;
      email?: string;
      fullName?: string;
      role?: string;
      status?: string;
    };
    const item = await createAccount(actor, {
      unit: String(body.unit || ""),
      code: String(body.code || ""),
      email: String(body.email || ""),
      fullName: body.fullName,
      role: String(body.role || "Sinh viên"),
      status: body.status,
    });
    setResponseStatus(event, 201);
    return { item };
  }),
);
