import { defineEventHandler, getRouterParam, readBody } from "h3";
import { withProblemHandler } from "../../../../../../common/api-error";
import type { ModuleKey } from "../../../../../../common/api-paths";
import { requireAuthenticatedRequest } from "../../../../../../security/request-guard";
import { reviewModuleRecord } from "../../../../../../services/module-crud.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const moduleKey = (getRouterParam(event, "moduleKey") || "") as Exclude<ModuleKey, "accounts">;
    const id = getRouterParam(event, "id") || "";
    const body = ((await readBody(event).catch(() => ({}))) || {}) as { note?: string };
    const item = await reviewModuleRecord(actor, moduleKey, id, "supplement", body.note);
    return { item };
  }),
);
