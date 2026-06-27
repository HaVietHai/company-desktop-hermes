import { describe, expect, it } from "vitest";
import { slugifyProfileName } from "./profileSlug";

// Mirror of the id constraint enforced in src/main/utils.ts.
const PROFILE_NAME_RE = /^[a-z0-9_][a-z0-9_-]{0,63}$/;

describe("slugifyProfileName", () => {
  it("transliterates Vietnamese diacritics to ASCII", () => {
    expect(slugifyProfileName("Trợ Lý Viết")).toBe("tro-ly-viet");
    expect(slugifyProfileName("Đội Marketing")).toBe("doi-marketing");
    expect(slugifyProfileName("Ứng Dụng số 1")).toBe("ung-dung-so-1");
  });

  it("lowercases, trims, and collapses separators", () => {
    expect(slugifyProfileName("  Hello   World!  ")).toBe("hello-world");
    expect(slugifyProfileName("café")).toBe("cafe");
  });

  it("never starts with a hyphen and respects the id constraint", () => {
    expect(slugifyProfileName("---tên---")).toBe("ten");
    for (const name of ["Trợ Lý Viết", "Đội A/B", "123 abc", "_x"]) {
      const slug = slugifyProfileName(name);
      expect(PROFILE_NAME_RE.test(slug)).toBe(true);
    }
  });

  it("returns empty string when nothing usable remains", () => {
    expect(slugifyProfileName("###")).toBe("");
    expect(slugifyProfileName("   ")).toBe("");
  });
});
