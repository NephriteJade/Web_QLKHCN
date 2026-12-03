import { defineEventHandler, getRouterParam, readBody, setResponseStatus } from "h3";
import { withProblemHandler } from "../../../../../common/api-error";
import type { ModuleKey } from "../../../../../common/api-paths";
import { requireAuthenticatedRequest } from "../../../../../security/request-guard";
import { createModuleRecord } from "../../../../../services/module-crud.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const moduleKey = (getRouterParam(event, "moduleKey") || "") as Exclude<ModuleKey, "accounts">;
    const body = ((await readBody(event).catch(() => ({}))) || {}) as Record<string, any>;
    const item = await createModuleRecord(actor, moduleKey, body);
    setResponseStatus(event, 201);
    return { item };
  }),
);
