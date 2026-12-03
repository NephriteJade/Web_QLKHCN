import { defineAction } from "@agent-native/core/action";
import { z } from "zod";
import { MODULE_KEYS, type ModuleKey } from "../server/common/api-paths";
import { resolveActionActor } from "../server/security/action-actor";
import { createModuleRecord } from "../server/services/module-crud.service";

const NON_ACCOUNT_MODULES = MODULE_KEYS.filter((k) => k !== "accounts") as [
  Exclude<ModuleKey, "accounts">,
  ...Exclude<ModuleKey, "accounts">[],
];

export default defineAction({
  description: "Create a new record in a QLKHCN academic module.",
  mcpTool: true,
  schema: z.object({
    moduleKey: z.enum(NON_ACCOUNT_MODULES).describe("Target QLKHCN module"),
    payload: z.record(z.string(), z.unknown()).describe("Record fields"),
  }),
  run: async ({ moduleKey, payload }) => {
    const actor = await resolveActionActor();
    return createModuleRecord(actor, moduleKey, payload);
  },
});
