import { describe, it, expect } from "vitest";
import { GrantBoard, grantsFor } from "./grants";

describe("GrantBoard + grantsFor", () => {
  it("a member sees only grants addressed to them; CEO sees all", () => {
    const b = new GrantBoard();
    b.grant({ memberId: "m1", skill: "viết content", grantedBy: "ceo" });
    b.grant({ memberId: "m2", skill: "thiết kế", grantedBy: "ceo" });
    expect(grantsFor(b.all(), "m1", "member")).toHaveLength(1);
    expect(grantsFor(b.all(), "m1", "member")[0].memberId).toBe("m1");
    expect(grantsFor(b.all(), "ceo", "ceo")).toHaveLength(2);
  });

  it("a new grant starts pending and trims the skill", () => {
    const b = new GrantBoard();
    const g = b.grant({ memberId: "m1", skill: "  SEO  ", grantedBy: "ceo" });
    expect(g.status).toBe("pending");
    expect(g.skill).toBe("SEO");
  });

  it("respond sets accepted/rejected + stores the reason code", () => {
    const b = new GrantBoard();
    const g = b.grant({ memberId: "m1", skill: "SEO", grantedBy: "ceo" });
    b.respond(g.id, false, "vetHighRiskRejected");
    expect(b.all()[0].status).toBe("rejected");
    expect(b.all()[0].reason).toBe("vetHighRiskRejected");
    b.respond(g.id, true, "manualAccept");
    expect(b.all()[0].status).toBe("accepted");
  });

  it("only ceo/lead may grant", () => {
    const b = new GrantBoard();
    expect(b.canGrant("ceo")).toBe(true);
    expect(b.canGrant("lead")).toBe(true);
    expect(b.canGrant("member")).toBe(false);
  });

  it("only the target member (or ceo) may respond", () => {
    const b = new GrantBoard();
    const g = b.grant({ memberId: "m1", skill: "SEO", grantedBy: "ceo" });
    expect(b.canRespond(g.id, "m1", "member")).toBe(true);
    expect(b.canRespond(g.id, "m2", "member")).toBe(false);
    expect(b.canRespond(g.id, "m2", "ceo")).toBe(true);
  });
});
