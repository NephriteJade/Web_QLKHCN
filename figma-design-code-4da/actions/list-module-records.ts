import { defineAction } from "@agent-native/core/action";
import { z } from "zod";
import { MODULE_KEYS } from "../server/common/api-paths";
import { resolveActionActor } from "../server/security/action-actor";
import { listAccounts } from "../server/services/account.service";
import { listModuleRecords } from "../server/services/module-crud.service";

export default defineAction({
  description: "List records for any Web_QLKHCN module from the SQL database.",
  mcpTool: true,
  schema: z.object({
    moduleKey: z.enum(MODULE_KEYS).describe("QLKHCN module key"),
    search: z.string().optional().describe("Optional search query"),
    filter: z.string().optional().describe("Optional status/category filter"),
    offset: z.number().int().min(0).default(0),
    limit: z.number().int().min(1).max(200).default(50),
  }),
  http: { method: "GET" },
  run: async ({ moduleKey, search, filter, offset, limit }) => {
    const actor = await resolveActionActor();
    if (moduleKey === "accounts") {
      const items = await listAccounts(actor);
      return { items: items.slice(offset, offset + limit), total: items.length, offset, limit };
    }
    return listModuleRecords(actor, moduleKey, { search, filter, offset, limit });
  },
});
