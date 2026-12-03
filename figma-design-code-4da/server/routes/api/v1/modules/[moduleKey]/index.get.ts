import { defineEventHandler, getQuery, getRouterParam } from "h3";
import { withProblemHandler } from "../../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../../security/request-guard";
import { listModuleRecords } from "../../../../../services/module-crud.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const moduleKey = getRouterParam(event, "moduleKey") || "";
    const query = getQuery(event);
    return listModuleRecords(actor, moduleKey, query);
  }),
);
