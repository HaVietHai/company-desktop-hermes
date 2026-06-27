import { join } from "path";
import { existsSync, readFileSync, writeFileSync, rmSync } from "fs";
import { HERMES_HOME } from "../installer";

/**
 * Member-side persistence: the hub address + signed member token, so a returning
 * member re-joins without a fresh invite code.
 */
const FILE = "office-membership.json";

export interface Membership {
  address: string;
  token: string;
  displayName: string;
}

function path(dir: string = HERMES_HOME): string {
  return join(dir, FILE);
}

export function loadMembership(dir: string = HERMES_HOME): Membership | null {
  try {
    if (existsSync(path(dir))) {
      const j = JSON.parse(readFileSync(path(dir), "utf8"));
      if (
        j &&
        typeof j.address === "string" &&
        typeof j.token === "string" &&
        typeof j.displayName === "string"
      ) {
        return j;
      }
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function saveMembership(m: Membership, dir: string = HERMES_HOME): void {
  writeFileSync(path(dir), JSON.stringify(m, null, 2), "utf8");
}

export function clearMembership(dir: string = HERMES_HOME): void {
  try {
    if (existsSync(path(dir))) rmSync(path(dir));
  } catch {
    /* ignore */
  }
}
