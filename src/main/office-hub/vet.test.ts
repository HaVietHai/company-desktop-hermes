import { describe, it, expect } from "vitest";
import { vetSkillGrant } from "./vet";

describe("vetSkillGrant — autonomous accept/reject", () => {
  it("rejects an empty skill", () => {
    expect(vetSkillGrant("  ", "member")).toEqual({
      accept: false,
      code: "vetEmpty",
    });
  });

  it("accepts an ordinary skill for a member", () => {
    const r = vetSkillGrant("viết content", "member");
    expect(r.accept).toBe(true);
    expect(r.code).toBe("vetOk");
  });

  it("a member auto-rejects a high-risk skill", () => {
    const r = vetSkillGrant("shell access", "member");
    expect(r.accept).toBe(false);
    expect(r.code).toBe("vetHighRiskRejected");
  });

  it("a lead accepts a high-risk skill", () => {
    const r = vetSkillGrant("deploy production", "lead");
    expect(r.accept).toBe(true);
    expect(r.code).toBe("vetHighRiskManager");
  });

  it("matches risk words on a word boundary, not as substrings", () => {
    // "format" is risky, but "informative" must NOT trip it.
    expect(vetSkillGrant("informative writing", "member").accept).toBe(true);
    expect(vetSkillGrant("format ổ đĩa", "member").accept).toBe(false);
  });
});
