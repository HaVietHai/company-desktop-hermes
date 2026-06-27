/**
 * An "Agent Class" (chức nghiệp) — a reusable bundle of skills + model/provider
 * + an optional persona seed that can be applied to any agent (profile).
 * Shared between the main process (store + apply), preload, and renderer (UI).
 */
export interface AgentClass {
  /** Stable slug id (ASCII), derived from displayName when not given. */
  id: string;
  /** Human-friendly label (may contain diacritics). */
  displayName: string;
  /** Optional accent colour for the card. */
  color?: string;
  /** Skill identifiers to install when applied. */
  skills: string[];
  /** Default model / provider granted to the agent. */
  model?: string;
  provider?: string;
  baseUrl?: string;
  /** Optional SOUL.md seed written to the agent when applied. */
  personaSeed?: string;
}
