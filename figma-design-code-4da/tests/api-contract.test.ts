import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ApiPaths } from "../server/common/api-paths";
import { API_ROUTES } from "@/lib/api/routes";

const ROOT = process.cwd();

describe("OpenAPI 3.1 Dual-Contract & ApiPaths Governance", () => {
  const openapiText = fs.readFileSync(path.join(ROOT, "docs/api/openapi.yaml"), "utf8");
  const catalogText = fs.readFileSync(path.join(ROOT, "docs/api/catalog.yml"), "utf8");

  it("declares OpenAPI 3.1.0 without OpenAPI 3.0 nullable keyword", () => {
    expect(openapiText).toMatch(/^openapi:\s*3\.1\.0/m);
    expect(openapiText).not.toMatch(/^\s*nullable:\s*true/m);
  });

  it("uses { items, total, offset, limit } pagination envelope on list responses", () => {
    for (const schemaName of [
      "ModuleRecordListResponse",
      "AccountListResponse",
      "AuditLogListResponse",
    ]) {
      expect(openapiText).toContain(`${schemaName}:`);
      const block = openapiText.split(`${schemaName}:`)[1]?.slice(0, 400) || "";
      expect(block).toContain("required: [items, total, offset, limit]");
    }
  });

  it("keeps catalog.yml entries synchronized with openapi.yaml paths and operations", () => {
    const catalogMethodPaths = Array.from(
      catalogText.matchAll(/- method:\s*(\w+)\s+path:\s*(\/api\/v1\S+)/g),
    ).map((m) => `${m[1].toUpperCase()} ${m[2].replace("/api/v1", "")}`);

    expect(catalogMethodPaths.length).toBeGreaterThanOrEqual(28);
    const uniqueCatalog = new Set(catalogMethodPaths);
    expect(uniqueCatalog.size).toBe(catalogMethodPaths.length);

    for (const entry of catalogMethodPaths) {
      const [, routePath] = entry.split(" ");
      expect(openapiText).toContain(`  ${routePath}:`);
    }
  });

  it("centralizes all endpoints in server ApiPaths and client API_ROUTES", () => {
    expect(Object.keys(ApiPaths).length).toBeGreaterThanOrEqual(20);
    expect(API_ROUTES.auth.csrf).toBe("/auth/csrf");
    expect(API_ROUTES.auth.login).toBe("/auth/login");
    expect(API_ROUTES.modules.collection("courses")).toBe("/modules/courses");
    expect(API_ROUTES.modules.approve("publications", "pub-01")).toBe(
      "/modules/publications/pub-01/approve",
    );
    expect(API_ROUTES.accounts.permissions("usr_admin_01")).toBe(
      "/accounts/usr_admin_01/permissions",
    );
  });
});
