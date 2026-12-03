import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { resolveFormFieldIndicator, sanitizeFormLabel } from "@/forms/form-field-meta";

function collectFiles(dir: string, exts: string[]): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

const ROOT = process.cwd();

describe("VJU Architecture & Quality Gates (CLUB-BASIC-VJU Standard)", () => {
  it("keeps only one unified frontend (no leftover figma-web-prototype-3ad directory)", () => {
    expect(fs.existsSync(path.join(ROOT, "figma-web-prototype-3ad"))).toBe(false);
  });

  it("enforces <= 400 LOC per file across app/ and server/", () => {
    const files = [
      ...collectFiles(path.join(ROOT, "app"), [".ts", ".tsx", ".css"]),
      ...collectFiles(path.join(ROOT, "server"), [".ts"]),
    ];
    const violations: string[] = [];
    for (const abs of files) {
      const lines = fs.readFileSync(abs, "utf8").split(/\r?\n/).length;
      if (lines > 400) {
        violations.push(`${path.relative(ROOT, abs)} (${lines} lines)`);
      }
    }
    expect(violations).toEqual([]);
  });

  it("contains zero mock data arrays or localStorage CRUD in app/", () => {
    const files = collectFiles(path.join(ROOT, "app"), [".ts", ".tsx"]);
    const forbidden = [
      /\bMOCK_USERS\b/,
      /\bINITIAL_COURSES\b/,
      /\bINITIAL_PUBLICATIONS\b/,
      /\bINITIAL_ACCOUNTS\b/,
      /localStorage\.getItem\(["']vju_(?:courses|publications|accounts|notifications)["']\)/,
    ];
    const hits: string[] = [];
    for (const abs of files) {
      const content = fs.readFileSync(abs, "utf8");
      for (const re of forbidden) {
        if (re.test(content)) {
          hits.push(`${path.relative(ROOT, abs)} matched ${re}`);
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it("contains zero off-palette Tailwind classes and zero hardcoded hex in UI components/forms", () => {
    const appFiles = collectFiles(path.join(ROOT, "app"), [".ts", ".tsx", ".css"]);
    const offPaletteRe =
      /\b(?:bg|text|border|from|via|to|ring)-(?:emerald|green|lime|purple|blue|sky|teal|indigo|violet|fuchsia|pink|cyan|orange)(?:-[0-9]{2,3})?(?:\/[0-9]+)?\b/g;
    const tailwindViolations: string[] = [];
    for (const abs of appFiles) {
      const rel = path.relative(ROOT, abs).replace(/\\/g, "/");
      const lines = fs.readFileSync(abs, "utf8").split(/\r?\n/);
      lines.forEach((line, i) => {
        const m = line.match(offPaletteRe);
        if (m) tailwindViolations.push(`${rel}:${i + 1} -> ${m.join(", ")}`);
      });
    }
    expect(tailwindViolations).toEqual([]);

    const uiFiles = [
      ...collectFiles(path.join(ROOT, "app/components"), [".ts", ".tsx"]),
      ...collectFiles(path.join(ROOT, "app/forms"), [".ts", ".tsx"]),
    ];
    const hexRe = /#[0-9a-fA-F]{3,8}\b/g;
    const hexViolations: string[] = [];
    for (const abs of uiFiles) {
      const rel = path.relative(ROOT, abs).replace(/\\/g, "/");
      if (rel.endsWith("dashboard-icons.tsx") || rel.endsWith("login-icons.tsx")) continue;
      const lines = fs.readFileSync(abs, "utf8").split(/\r?\n/);
      lines.forEach((line, i) => {
        const m = line.match(hexRe);
        if (m) hexViolations.push(`${rel}:${i + 1} -> ${m.join(", ")}`);
      });
    }
    expect(hexViolations).toEqual([]);
  });

  it("enforces form-field-meta rules and zero hardcoded optional suffixes", () => {
    expect(sanitizeFormLabel("Đơn vị (tuỳ chọn)")).toBe("Đơn vị");
    expect(sanitizeFormLabel("Mật khẩu (6+ ký tự)")).toBe("Mật khẩu (6+ ký tự)");
    expect(resolveFormFieldIndicator({ required: true })).toBe("required");
    expect(resolveFormFieldIndicator({ required: false })).toBe("optional");
    expect(resolveFormFieldIndicator({ hideIndicator: true, required: true })).toBe("none");

    const files = collectFiles(path.join(ROOT, "app"), [".ts", ".tsx"]);
    for (const abs of files) {
      if (abs.endsWith("form-field-meta.ts")) continue;
      const content = fs.readFileSync(abs, "utf8");
      const matches = content.match(/label:\s*"[^"]*(?:tuỳ chọn|tùy chọn)[^"]*"/gi);
      expect(matches).toBeNull();
    }
  });
});
