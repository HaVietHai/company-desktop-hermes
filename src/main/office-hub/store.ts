import { join } from "path";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { HERMES_HOME } from "../installer";
import { generateHubSecret } from "./tokens";
import type { OfficeMember, OfficeRole } from "../../shared/office-hub";

/**
 * Persistent state for the Office Hub (host side). Lives in a single global
 * JSON at the Hermes home root — it spans all profiles. Holds:
 *  - hubSecret: the HMAC signing secret (so member tokens survive a restart),
 *  - members: the known roster (id, name, role) so re-auth keeps roles.
 * Online/position are runtime-only and NOT persisted.
 */
const HUB_FILE = "office-hub.json";

type StoredMember = Pick<OfficeMember, "id" | "displayName" | "role" | "machine">;

interface HubState {
  hubSecret: string;
  members: StoredMember[];
}

function hubPath(dir: string = HERMES_HOME): string {
  return join(dir, HUB_FILE);
}

function read(dir: string): HubState {
  try {
    const path = hubPath(dir);
    if (existsSync(path)) {
      const parsed = JSON.parse(readFileSync(path, "utf8"));
      if (parsed && typeof parsed.hubSecret === "string") {
        return {
          hubSecret: parsed.hubSecret,
          members: Array.isArray(parsed.members) ? parsed.members : [],
        };
      }
    }
  } catch {
    /* fall through to fresh state */
  }
  return { hubSecret: generateHubSecret(), members: [] };
}

function write(state: HubState, dir: string): void {
  writeFileSync(hubPath(dir), JSON.stringify(state, null, 2), "utf8");
}

/** Get (creating + persisting on first use) the hub's signing secret. */
export function getHubSecret(dir: string = HERMES_HOME): string {
  const state = read(dir);
  if (!existsSync(hubPath(dir))) write(state, dir);
  return state.hubSecret;
}

export function loadStoredMembers(dir: string = HERMES_HOME): StoredMember[] {
  return read(dir).members;
}

/** Upsert a member's persisted record (id, name, role). */
export function saveMember(
  member: StoredMember,
  dir: string = HERMES_HOME,
): void {
  const state = read(dir);
  state.members = state.members.filter((m) => m.id !== member.id);
  state.members.push(member);
  write(state, dir);
}

export function setMemberRole(
  id: string,
  role: OfficeRole,
  dir: string = HERMES_HOME,
): void {
  const state = read(dir);
  const m = state.members.find((x) => x.id === id);
  if (m) {
    m.role = role;
    write(state, dir);
  }
}

export function removeStoredMember(id: string, dir: string = HERMES_HOME): void {
  const state = read(dir);
  state.members = state.members.filter((m) => m.id !== id);
  write(state, dir);
}
