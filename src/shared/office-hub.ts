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
  | { type: "leave" };

// hub → client
export type ServerMessage =
  | { type: "enrolled"; token: string; self: OfficeMember }
  | { type: "authed"; self: OfficeMember }
  | { type: "roster"; roster: RosterSnapshot }
  | { type: "tasks"; tasks: Task[] }
  | { type: "error"; message: string };
