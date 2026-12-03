import { defineEventHandler, getQuery } from "h3";
import { withProblemHandler } from "../../../../common/api-error";
import { parseOffsetLimit, toPageEnvelope } from "../../../../common/pagination";
import { requireAuthenticatedRequest } from "../../../../security/request-guard";
import { listAccounts } from "../../../../services/account.service";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const query = getQuery(event);
    const search = String(query.search || "").trim().toLowerCase();
    const filter = String(query.filter || "all").trim();

    let items = await listAccounts(actor);
    if (filter && filter !== "all") {
      items = items.filter((a) => a.status === filter);
    }
    if (search) {
      items = items.filter(
        (a) =>
          a.unit.toLowerCase().includes(search) ||
          a.code.toLowerCase().includes(search) ||
          a.email.toLowerCase().includes(search) ||
          a.fullName.toLowerCase().includes(search),
      );
    }
    return toPageEnvelope(items, parseOffsetLimit(query, 100, 500));
  }),
);
