import { defineEventHandler } from "h3";
import { withProblemHandler } from "../../../../common/api-error";
import { issueCsrfToken } from "../../../../security/csrf";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const token = issueCsrfToken(event);
    return { token };
  }),
);
