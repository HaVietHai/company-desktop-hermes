/**
 * Shared types for the networked "Phòng Họp" (Meeting Room) — the Office Hub
 * presence layer. Used by the main process (hub server + client) and the
 * renderer (Meeting Room UI). Pha 1: presence + enrollment + roster.
 */

/** Company-level role, enforced server-side by the hub (never self-declared). */
export type OfficeRole = "ceo" | "lead" | "member";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface OfficeMember {
  /** Stable id assigned by the hub at enrollment. */
  id: string;
  displayName: string;
  role: OfficeRole;
  /** Friendly machine label, if provided. */
  machine?: string;
  online: boolean;
  /** Epoch ms of last heartbeat. */
  lastSeen: number;
  /** Avatar position in the 3D room (filled in Pha 1.5). */
  position?: Vec3;
}

export interface RosterSnapshot {
  hostName: string;
  members: OfficeMember[];
}

/** Member-side saved credential to re-join a hub without a fresh invite code. */
export interface OfficeMembership {
  address: string;
  token: string;
  displayName: string;
}

// ── Tasks ────────────────────────────────────────────────────────────────
export type TaskStatus = "todo" | "doing" | "done";

export interface Task {
  id: string;
  title: string;
  /** Member ids this task is assigned to (shared when more than one). */
  assignees: string[];
  status: TaskStatus;
  /** 0–100. */
  progress: number;
  createdBy: string;
  createdAt: number;
}

// ── Skill grants (Pha 3) ───────────────────────────────────────────────────
// The CEO (or a lead) grants a skill to a member; the member's agent
// autonomously vets it (accept/reject) before it takes effect.
export type GrantStatus = "pending" | "accepted" | "rejected";

export interface SkillGrant {
  id: string;
  /** Member the skill is granted to. */
  memberId: string;
  skill: string;
  status: GrantStatus;
  /** Stable reason code for the decision (mapped to text by the UI). */
  reason?: string;
  grantedBy: string;
  grantedAt: number;
}

// ── Wire protocol ────────────────────────────────────────────────────────
// client → hub
export type ClientMessage =
  | { type: "enroll"; code: string; displayName: string; machine?: string }
  | { type: "auth"; token: string }
  | { type: "heartbeat" }
  | { type: "position"; position: Vec3 }
  | {
      type: "update-task";
      id: string;
      status?: TaskStatus;
      progress?: number;
    }
  | { type: "grant-skill"; memberId: string; skill: string }
  | { type: "respond-grant"; id: string; accept: boolean; reason?: string }
  | { type: "leave" };

// hub → client
export type ServerMessage =
  | { type: "enrolled"; token: string; self: OfficeMember }
  | { type: "authed"; self: OfficeMember }
  | { type: "roster"; roster: RosterSnapshot }
  | { type: "tasks"; tasks: Task[] }
  | { type: "grants"; grants: SkillGrant[] }
  | { type: "error"; message: string };
