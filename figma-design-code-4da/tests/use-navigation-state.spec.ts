import { describe, expect, it } from "vitest";

import { commandPathForNavigation } from "../app/hooks/use-navigation-state";

describe("commandPathForNavigation", () => {
  it("returns the declared path when one is provided", () => {
    expect(commandPathForNavigation({ path: "/publications" })).toBe("/publications");
  });

  it("preserves query strings and hashes in declared paths", () => {
    expect(
      commandPathForNavigation({ path: "/publications?page=2#list" }),
    ).toBe("/publications?page=2#list");
  });

  it("falls back to the home route when no path is provided", () => {
    expect(commandPathForNavigation({ view: "home" })).toBe("/");
    expect(commandPathForNavigation({ view: "unknown-view" })).toBe("/");
    expect(commandPathForNavigation({})).toBe("/");
  });

  it("ignores non-string path values", () => {
    expect(
      commandPathForNavigation({ path: 42 as unknown as string }),
    ).toBe("/");
  });
});
