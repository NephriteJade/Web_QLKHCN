import { defineEventHandler, getRouterParam, setResponseStatus } from "h3";
import { withProblemHandler } from "../../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../../security/request-guard";
import { deleteOrAnonymizeAccount } from "../../../../../services/account.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const id = getRouterParam(event, "id") || "";
    await deleteOrAnonymizeAccount(actor, id);
    setResponseStatus(event, 204);
    return null;
  }),
);
