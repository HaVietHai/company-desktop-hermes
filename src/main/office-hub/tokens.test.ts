import { describe, it, expect } from "vitest";
import {
  generateInviteCode,
  generateHubSecret,
  signMemberToken,
  verifyMemberToken,
} from "./tokens";

describe("office-hub tokens", () => {
  it("generates invite codes of the right shape from an unambiguous alphabet", () => {
    const code = generateInviteCode();
    expect(code).toHaveLength(8);
    expect(code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
    // No ambiguous characters.
    expect(code).not.toMatch(/[0O1I]/);
  });

  it("two invite codes are (almost surely) different", () => {
    expect(generateInviteCode()).not.toBe(generateInviteCode());
  });

  it("signs and verifies a member token round-trip", () => {
    const secret = generateHubSecret();
    const payload = { memberId: "m1", role: "lead" as const, issuedAt: 123 };
    const token = signMemberToken(secret, payload);
    expect(verifyMemberToken(secret, token)).toEqual(payload);
  });

  it("rejects a token signed with a different secret", () => {
    const token = signMemberToken(generateHubSecret(), {
      memberId: "m1",
      role: "member",
      issuedAt: 1,
    });
    expect(verifyMemberToken(generateHubSecret(), token)).toBeNull();
  });

  it("rejects a tampered role (forged higher privilege)", () => {
    const secret = generateHubSecret();
    const token = signMemberToken(secret, {
      memberId: "m1",
      role: "member",
      issuedAt: 1,
    });
    // Attacker swaps the payload to claim "ceo" but keeps the old signature.
    const forgedBody = Buffer.from(
      JSON.stringify({ memberId: "m1", role: "ceo", issuedAt: 1 }),
    ).toString("base64url");
    const forged = `${forgedBody}.${token.slice(token.lastIndexOf(".") + 1)}`;
    expect(verifyMemberToken(secret, forged)).toBeNull();
  });

  it("rejects malformed tokens", () => {
    const secret = generateHubSecret();
    expect(verifyMemberToken(secret, "garbage")).toBeNull();
    expect(verifyMemberToken(secret, "a.b.c")).toBeNull();
    expect(verifyMemberToken(secret, "")).toBeNull();
  });
});
