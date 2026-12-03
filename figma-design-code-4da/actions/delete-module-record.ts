import { defineAction } from "@agent-native/core/action";
import { z } from "zod";
import { MODULE_KEYS, type ModuleKey } from "../server/common/api-paths";
import { resolveActionActor } from "../server/security/action-actor";
import { deleteModuleRecord } from "../server/services/module-crud.service";

const NON_ACCOUNT_MODULES = MODULE_KEYS.filter((k) => k !== "accounts") as [
  Exclude<ModuleKey, "accounts">,
  ...Exclude<ModuleKey, "accounts">[],
];

export default defineAction({
  description: "Delete a QLKHCN module record by id or stt.",
  mcpTool: true,
  schema: z.object({
    moduleKey: z.enum(NON_ACCOUNT_MODULES),
    id: z.string().min(1).describe("Record ID or STT"),
  }),
  http: { method: "DELETE" },
  run: async ({ moduleKey, id }) => {
    const actor = await resolveActionActor();
    await deleteModuleRecord(actor, moduleKey, id);
    return { deleted: true, id };
  },
});
