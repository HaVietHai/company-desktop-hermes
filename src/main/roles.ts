import { join } from "path";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { HERMES_HOME } from "./installer";

/**
 * Agent roles ("CEO" permission layer). Roles span all agents, so they live in
 * a single global JSON at the Hermes home root — not in any per-profile DB.
 *
 * v1 models a single CEO: the agent allowed to read across all agents' sessions
 * (the cross-agent visibility + grant/request flow builds on this). Everyone
 * else is a regular member, isolated to their own home by default.
 */
const ROLES_FILE = "agent-roles.json";

function rolesPath(dir: string = HERMES_HOME): string {
  return join(dir, ROLES_FILE);
}

/** The profile currently designated as CEO, or null when none is set. */
export function getCeo(dir: string = HERMES_HOME): string | null {
  try {
    const path = rolesPath(dir);
    if (!existsSync(path)) return null;
    const parsed = JSON.parse(readFileSync(path, "utf-8"));
    return typeof parsed?.ceoProfile === "string" && parsed.ceoProfile
      ? parsed.ceoProfile
      : null;
  } catch {
    return null;
  }
}

/** Set (or clear, with null) the CEO. Only one agent can be CEO at a time. */
export function setCeo(
  profile: string | null,
  dir: string = HERMES_HOME,
): { success: boolean; error?: string } {
  try {
    writeFileSync(
      rolesPath(dir),
      JSON.stringify({ ceoProfile: profile || null }, null, 2),
      "utf-8",
    );
    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}
