import type { H3Event } from "h3";
import { getCookie, getHeader, setCookie } from "h3";
import { ApiException } from "../common/api-error";
import { generateOpaqueToken } from "./crypto";

export const CSRF_COOKIE_NAME = "XSRF-TOKEN";
export const CSRF_HEADER_NAME = "x-xsrf-token";

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function issueCsrfToken(event: H3Event): string {
  const existing = getCookie(event, CSRF_COOKIE_NAME);
  if (existing && existing.length >= 16) {
    return existing;
  }
  const token = generateOpaqueToken(24);
  setCookie(event, CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24,
  });
  return token;
}

export function assertCsrfValid(event: H3Event): void {
  const method = (event.method || "GET").toUpperCase();
  if (!UNSAFE_METHODS.has(method)) return;

  const cookieToken = getCookie(event, CSRF_COOKIE_NAME);
  const headerToken = getHeader(event, CSRF_HEADER_NAME);

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    throw new ApiException(
      403,
      "CSRF_INVALID",
      "Invalid or missing CSRF token. Refresh and try again.",
    );
  }
}
