import type { H3Event } from "h3";
import { setHeader, setResponseStatus } from "h3";

export interface ProblemDetail {
  type: string;
  title: string;
  status: number;
  detail: string;
  code: string;
  instance?: string;
}

export class ApiException extends Error {
  readonly status: number;
  readonly code: string;
  readonly title: string;

  constructor(status: number, code: string, detail: string, title?: string) {
    super(detail);
    this.name = "ApiException";
    this.status = status;
    this.code = code;
    this.title = title || defaultTitleForStatus(status);
  }
}

function defaultTitleForStatus(status: number): string {
  switch (status) {
    case 400:
      return "Bad Request";
    case 401:
      return "Unauthorized";
    case 403:
      return "Forbidden";
    case 404:
      return "Not Found";
    case 409:
      return "Conflict";
    case 413:
      return "Payload Too Large";
    case 429:
      return "Too Many Requests";
    default:
      return status >= 500 ? "Internal Server Error" : "Request Error";
  }
}

/**
 * Anti-ID-enumeration policy (ADR-003):
 * Only GLOBAL-scope administrators receive 404 for unknown resource IDs;
 * non-global users receive 403 PERMISSION_DENIED so UUID/ID probing cannot
 * distinguish missing records from records outside their scope.
 */
export function throwResourceNotFound(role: string, resourceLabel = "Resource"): never {
  if (role === "admin") {
    throw new ApiException(404, "RESOURCE_NOT_FOUND", `${resourceLabel} not found.`);
  }
  throw new ApiException(403, "PERMISSION_DENIED", "You do not have permission to access this resource.");
}

export function toProblemDetail(err: unknown, instance?: string): ProblemDetail {
  if (err instanceof ApiException) {
    return {
      type: `https://vju.edu.vn/problems/${err.code.toLowerCase().replace(/_/g, "-")}`,
      title: err.title,
      status: err.status,
      detail: err.message,
      code: err.code,
      ...(instance ? { instance } : {}),
    };
  }
  const message =
    err instanceof Error && err.message ? err.message : "An unexpected error occurred.";
  return {
    type: "https://vju.edu.vn/problems/internal-error",
    title: "Internal Server Error",
    status: 500,
    detail: message,
    code: "INTERNAL_ERROR",
    ...(instance ? { instance } : {}),
  };
}

export async function withProblemHandler<T>(
  event: H3Event,
  fn: () => Promise<T>,
): Promise<T | ProblemDetail> {
  try {
    return await fn();
  } catch (err) {
    const problem = toProblemDetail(err, event.path);
    setResponseStatus(event, problem.status);
    setHeader(event, "Content-Type", "application/problem+json; charset=utf-8");
    return problem;
  }
}
