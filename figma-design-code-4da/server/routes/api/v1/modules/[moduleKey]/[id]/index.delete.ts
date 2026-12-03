import { defineEventHandler, getRouterParam, setResponseStatus } from "h3";
import { withProblemHandler } from "../../../../../../common/api-error";
import type { ModuleKey } from "../../../../../../common/api-paths";
import { requireAuthenticatedRequest } from "../../../../../../security/request-guard";
import { deleteModuleRecord } from "../../../../../../services/module-crud.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const moduleKey = (getRouterParam(event, "moduleKey") || "") as Exclude<ModuleKey, "accounts">;
    const id = getRouterParam(event, "id") || "";
    await deleteModuleRecord(actor, moduleKey, id);
    setResponseStatus(event, 204);
    return null;
  }),
);
