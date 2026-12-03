import type { H3Event } from "h3";
import { ensureSeeded } from "../bootstrap/seed";
import { assertCsrfValid } from "./csrf";
import { resolveActor, type Actor } from "./session";

export async function requireAuthenticatedRequest(event: H3Event): Promise<Actor> {
  await ensureSeeded();
  assertCsrfValid(event);
  return resolveActor(event);
}
