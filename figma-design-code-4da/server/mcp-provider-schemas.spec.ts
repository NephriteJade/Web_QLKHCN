import { fileURLToPath } from "node:url";

import {
  loadTemplateMcpConformance,
  providerSchemaViolations,
  templateMcpCatalogModes,
  type TemplateMcpConformance,
} from "@agent-native/core/testing";
import { beforeAll, describe, expect, it } from "vitest";

import registry from "../.generated/actions-registry";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));

// The framework's default loader uses a native `import()` with @vite-ignore,
// which cannot resolve the extensionless TypeScript imports inside the
// generated registry. Route the registry through Vite so aliases and TS
// resolution apply; other files fall back to the native loader.
async function importTemplateModule(file: string) {
  if (file.endsWith("actions-registry.ts")) {
    return { default: registry };
  }
  return import(/* @vite-ignore */ file);
}

describe("Chat MCP catalogs", () => {
  let template: TemplateMcpConformance;

  beforeAll(async () => {
    template = await loadTemplateMcpConformance(projectRoot, importTemplateModule);
  }, 180_000);

  it.each(templateMcpCatalogModes(projectRoot))(
    "advertises only schemas that pass every pinned provider rule in the %s catalog",
    async (mode: any) => {
      const tools = await template.listCatalog(mode);
      expect(tools.length).toBeGreaterThan(0);
      expect(tools.flatMap((tool) => providerSchemaViolations(tool))).toEqual(
        [],
      );
    },
    60_000,
  );
});
