import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { listClasses, saveClass, deleteClass } from "./classes";

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "hermes-classes-"));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("agent classes store", () => {
  it("returns an empty list when no store exists", () => {
    expect(listClasses(dir)).toEqual([]);
  });

  it("derives an ASCII slug id from an accented display name", () => {
    const res = saveClass({ displayName: "Người Viết Nội Dung" }, dir);
    expect(res.success).toBe(true);
    expect(res.class?.id).toBe("nguoi-viet-noi-dung");
    expect(res.class?.displayName).toBe("Người Viết Nội Dung");
  });

  it("persists and reloads a class with its fields", () => {
    saveClass(
      {
        displayName: "Writer",
        skills: ["humanizer", "pretext"],
        model: "gpt-x",
        provider: "openai",
        personaSeed: "You are a concise writer.",
      },
      dir,
    );
    const [cls] = listClasses(dir);
    expect(cls.skills).toEqual(["humanizer", "pretext"]);
    expect(cls.model).toBe("gpt-x");
    expect(cls.provider).toBe("openai");
    expect(cls.personaSeed).toContain("concise");
  });

  it("upserts by id instead of duplicating", () => {
    saveClass({ id: "writer", displayName: "Writer", skills: ["a"] }, dir);
    saveClass({ id: "writer", displayName: "Writer 2", skills: ["b"] }, dir);
    const list = listClasses(dir);
    expect(list).toHaveLength(1);
    expect(list[0].displayName).toBe("Writer 2");
    expect(list[0].skills).toEqual(["b"]);
  });

  it("deletes a class by id", () => {
    saveClass({ id: "writer", displayName: "Writer" }, dir);
    saveClass({ id: "coder", displayName: "Coder" }, dir);
    deleteClass("writer", dir);
    const list = listClasses(dir);
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe("coder");
  });

  it("rejects a class without a usable name", () => {
    expect(saveClass({ displayName: "   " }, dir).success).toBe(false);
    expect(saveClass({ displayName: "###" }, dir).success).toBe(false);
  });
});
