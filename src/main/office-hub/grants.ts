import { randomUUID } from "crypto";
import type { SkillGrant, OfficeRole } from "../../shared/office-hub";

/**
 * ACL: a member sees only the skill grants addressed to them; the CEO sees
 * every grant (to track who accepted/rejected what). Enforced server-side.
 */
export function grantsFor(
  grants: SkillGrant[],
  memberId: string,
  role: OfficeRole,
): SkillGrant[] {
  if (role === "ceo") return grants;
  return grants.filter((g) => g.memberId === memberId);
}

export class GrantBoard {
  private grants: SkillGrant[] = [];

  all(): SkillGrant[] {
    return this.grants;
  }

  grant(input: {
    memberId: string;
    skill: string;
    grantedBy: string;
  }): SkillGrant {
    const g: SkillGrant = {
      id: randomUUID(),
      memberId: input.memberId,
      skill: input.skill.trim(),
      status: "pending",
      grantedBy: input.grantedBy,
      grantedAt: Date.now(),
    };
    this.grants.push(g);
    return g;
  }

  respond(id: string, accept: boolean, reason?: string): SkillGrant | null {
    const g = this.grants.find((x) => x.id === id);
    if (!g) return null;
    g.status = accept ? "accepted" : "rejected";
    if (reason) g.reason = reason;
    return g;
  }

  remove(id: string): void {
    this.grants = this.grants.filter((g) => g.id !== id);
  }

  /** Only a CEO or a lead may grant skills. */
  canGrant(role: OfficeRole): boolean {
    return role === "ceo" || role === "lead";
  }

  /** The target member (or the CEO) may respond to grant `id`. */
  canRespond(id: string, memberId: string, role: OfficeRole): boolean {
    if (role === "ceo") return true;
    const g = this.grants.find((x) => x.id === id);
    return !!g && g.memberId === memberId;
  }
}
