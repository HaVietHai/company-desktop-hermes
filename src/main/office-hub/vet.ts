import type { OfficeRole } from "../../shared/office-hub";

/**
 * The member agent's autonomous judgment on a granted skill — accept or reject.
 *
 * This is a deterministic, rule-based stand-in for a real Hermes-core decision;
 * the live agent reasoning plugs in here later (same signature). Policy: a
 * regular member auto-rejects high-risk skills — those need the boss to confirm
 * by granting through a higher role — while leads/CEO accept them.
 *
 * Returns a stable `code` (not prose) so the UI can localise the reason.
 */
const HIGH_RISK = [
  "shell",
  "exec",
  "sudo",
  "rm",
  "delete",
  "drop",
  "payment",
  "wallet",
  "transfer",
  "deploy",
  "admin",
  "root",
  "format",
  "ssh",
  "secret",
  "password",
];

export type VetCode =
  | "vetEmpty"
  | "vetHighRiskRejected"
  | "vetHighRiskManager"
  | "vetOk";

export function vetSkillGrant(
  skill: string,
  role: OfficeRole,
): { accept: boolean; code: VetCode } {
  const s = skill.trim().toLowerCase();
  if (!s) return { accept: false, code: "vetEmpty" };
  const risky = HIGH_RISK.some((w) => new RegExp(`\\b${w}`, "i").test(s));
  if (risky) {
    if (role === "member") {
      return { accept: false, code: "vetHighRiskRejected" };
    }
    return { accept: true, code: "vetHighRiskManager" };
  }
  return { accept: true, code: "vetOk" };
}
