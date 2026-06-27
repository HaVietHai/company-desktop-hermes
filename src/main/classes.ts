import { join } from "path";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { HERMES_HOME } from "./installer";
import { slugifyProfileName } from "../shared/profileSlug";
import { installSkill } from "./skills";
import { setModelConfig } from "./config";
import { writeSoul } from "./soul";
import type { AgentClass } from "../shared/agentClass";

// Classes are global (they span all agents), so they live in a single JSON at
// the Hermes home root — NOT in any per-profile state DB. Applying a class just
// re-runs existing per-profile operations (install skills, set model, write
// SOUL); Hermes itself has no notion of classes.
export type { AgentClass };

const CLASSES_FILE = "agent-classes.json";
const MAX_NAME_LEN = 80;

function classesPath(dir: string = HERMES_HOME): string {
  return join(dir, CLASSES_FILE);
}

function sanitize(raw: unknown): AgentClass | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === "string" ? r.id.trim() : "";
  const displayName =
    typeof r.displayName === "string" ? r.displayName.trim() : "";
  if (!id || !displayName) return null;
  const cls: AgentClass = {
    id,
    displayName: displayName.slice(0, MAX_NAME_LEN),
    skills: Array.isArray(r.skills)
      ? r.skills.filter((s): s is string => typeof s === "string")
      : [],
  };
  if (typeof r.color === "string") cls.color = r.color;
  if (typeof r.model === "string" && r.model) cls.model = r.model;
  if (typeof r.provider === "string" && r.provider) cls.provider = r.provider;
  if (typeof r.baseUrl === "string" && r.baseUrl) cls.baseUrl = r.baseUrl;
  if (typeof r.personaSeed === "string" && r.personaSeed.trim()) {
    cls.personaSeed = r.personaSeed;
  }
  return cls;
}

export function listClasses(dir: string = HERMES_HOME): AgentClass[] {
  try {
    const path = classesPath(dir);
    if (!existsSync(path)) return [];
    const parsed = JSON.parse(readFileSync(path, "utf-8"));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitize)
      .filter((c): c is AgentClass => c !== null)
      .sort((a, b) => a.displayName.localeCompare(b.displayName));
  } catch {
    return [];
  }
}

function writeClasses(list: AgentClass[], dir: string = HERMES_HOME): void {
  writeFileSync(classesPath(dir), JSON.stringify(list, null, 2), "utf-8");
}

export interface SaveClassResult {
  success: boolean;
  error?: string;
  class?: AgentClass;
}

export function saveClass(
  input: Partial<AgentClass> & { displayName: string },
  dir: string = HERMES_HOME,
): SaveClassResult {
  const displayName = (input.displayName || "").trim();
  if (!displayName) {
    return { success: false, error: "A class name is required" };
  }
  // Reuse the profile slug rule so ids stay stable and filesystem-safe.
  const id = (input.id || "").trim() || slugifyProfileName(displayName);
  if (!id) {
    return { success: false, error: "Could not derive a valid id from name" };
  }
  const cls: AgentClass = {
    id,
    displayName: displayName.slice(0, MAX_NAME_LEN),
    color: input.color,
    skills: Array.isArray(input.skills)
      ? input.skills.filter((s) => typeof s === "string")
      : [],
    model: input.model || undefined,
    provider: input.provider || undefined,
    baseUrl: input.baseUrl || undefined,
    personaSeed: input.personaSeed?.trim() ? input.personaSeed : undefined,
  };
  try {
    const list = listClasses(dir).filter((c) => c.id !== id);
    list.push(cls);
    list.sort((a, b) => a.displayName.localeCompare(b.displayName));
    writeClasses(list, dir);
    return { success: true, class: cls };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export function deleteClass(
  id: string,
  dir: string = HERMES_HOME,
): { success: boolean; error?: string } {
  try {
    const list = listClasses(dir).filter((c) => c.id !== id);
    writeClasses(list, dir);
    return { success: true };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

export interface ApplyClassResult {
  success: boolean;
  error?: string;
  /** Skills that failed to install (if any), so the UI can surface them. */
  failedSkills?: string[];
}

/**
 * Apply a class to an agent: install its skills, set its model/provider, and
 * (when present) write its persona seed. Additive — it never uninstalls the
 * agent's existing skills.
 */
export function applyClassToProfile(
  classId: string,
  profile: string,
  dir: string = HERMES_HOME,
): ApplyClassResult {
  const cls = listClasses(dir).find((c) => c.id === classId);
  if (!cls) return { success: false, error: "Class not found" };

  const failedSkills: string[] = [];
  for (const skill of cls.skills) {
    const result = installSkill(skill, profile);
    if (!result.success) failedSkills.push(skill);
  }

  try {
    if (cls.model) {
      setModelConfig(
        cls.provider || "",
        cls.model,
        cls.baseUrl || "",
        profile,
      );
    }
    if (cls.personaSeed) {
      writeSoul(cls.personaSeed, profile);
    }
  } catch (err) {
    return { success: false, error: (err as Error).message, failedSkills };
  }

  return {
    success: true,
    failedSkills: failedSkills.length ? failedSkills : undefined,
  };
}
