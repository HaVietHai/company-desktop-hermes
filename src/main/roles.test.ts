import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { getCeo, setCeo } from "./roles";

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "hermes-roles-"));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("agent roles (CEO)", () => {
  it("returns null when no role is set", () => {
    expect(getCeo(dir)).toBeNull();
  });

  it("sets and reads the CEO", () => {
    setCeo("bin_cua_me", dir);
    expect(getCeo(dir)).toBe("bin_cua_me");
  });

  it("replaces the CEO (only one at a time)", () => {
    setCeo("a", dir);
    setCeo("b", dir);
    expect(getCeo(dir)).toBe("b");
  });

  it("clears the CEO with null", () => {
    setCeo("a", dir);
    setCeo(null, dir);
    expect(getCeo(dir)).toBeNull();
  });
});
