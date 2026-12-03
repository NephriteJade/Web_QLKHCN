import { defineEventHandler } from "h3";
import { withProblemHandler } from "../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../security/request-guard";
import { getOverviewStatistics } from "../../../../services/statistics.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    await requireAuthenticatedRequest(event);
    return getOverviewStatistics();
  }),
);
