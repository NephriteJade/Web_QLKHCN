import { defineAction } from "@agent-native/core/action";
import { z } from "zod";
import { MODULE_KEYS, type ModuleKey } from "../server/common/api-paths";
import { resolveActionActor } from "../server/security/action-actor";
import { reviewModuleRecord } from "../server/services/module-crud.service";

const NON_ACCOUNT_MODULES = MODULE_KEYS.filter((k) => k !== "accounts") as [
  Exclude<ModuleKey, "accounts">,
  ...Exclude<ModuleKey, "accounts">[],
];

export default defineAction({
  description: "Approve or request supplement on a QLKHCN workflow record.",
  mcpTool: true,
  schema: z.object({
    moduleKey: z.enum(NON_ACCOUNT_MODULES),
    id: z.string().min(1),
    decision: z.enum(["approved", "supplement"]),
    note: z.string().optional(),
  }),
  run: async ({ moduleKey, id, decision, note }) => {
    const actor = await resolveActionActor();
    return reviewModuleRecord(actor, moduleKey, id, decision, note);
  },
});
