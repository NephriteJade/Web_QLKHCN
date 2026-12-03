import { defineNitroPlugin } from "@agent-native/core/server";
import { ensureSeeded } from "../bootstrap/seed";

export default defineNitroPlugin(async () => {
  await ensureSeeded().catch((err) => {
    console.warn("[seed] Deferred initial DB seed:", err?.message || err);
  });
});
