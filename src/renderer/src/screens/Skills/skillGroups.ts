// Maps the granular, author-defined skill categories (derived from the
// `skills/<category>/<name>/` folder structure) into a small set of high-level
// groups used for filtering in the Skills tab. The original author category is
// still shown verbatim on each card — this only adds a coarser lens on top.
//
// Anything not listed falls back to "other". Extend the map below as new
// marketplace categories appear.

export type SkillGroupKey =
  | "media"
  | "content"
  | "code"
  | "design"
  | "game"
  | "productivity"
  | "ai"
  | "other";

// Order the filter pills are rendered in.
export const SKILL_GROUP_ORDER: SkillGroupKey[] = [
  "media",
  "content",
  "code",
  "design",
  "game",
  "productivity",
  "ai",
  "other",
];

// Granular category slug (lowercased, spaces -> hyphens) -> group.
const CATEGORY_TO_GROUP: Record<string, SkillGroupKey> = {
  // Media & social
  media: "media",
  social: "media",
  "social-media": "media",
  communication: "media",
  messaging: "media",
  audio: "media",
  video: "media",
  music: "media",

  // Content & creative
  creative: "content",
  writing: "content",
  content: "content",
  copywriting: "content",
  document: "content",
  documents: "content",
  marketing: "content",

  // Code & software
  code: "code",
  coding: "code",
  software: "code",
  programming: "code",
  github: "code",
  git: "code",
  devops: "code",
  web: "code",
  "web-dev": "code",
  database: "code",
  "data-science": "code",
  data: "code",
  testing: "code",

  // Design & UI/UX
  design: "design",
  "ui-ux": "design",
  ui: "design",
  ux: "design",
  frontend: "design",

  // Games
  game: "game",
  games: "game",
  gaming: "game",

  // Productivity & utilities
  productivity: "productivity",
  apple: "productivity",
  email: "productivity",
  calendar: "productivity",
  notes: "productivity",
  office: "productivity",
  finance: "productivity",
  research: "productivity",
  automation: "productivity",
  utility: "productivity",
  utilities: "productivity",

  // AI agents
  "autonomous-ai-agents": "ai",
  agents: "ai",
  agent: "ai",
  ai: "ai",
  llm: "ai",
};

export function categoryToGroup(category: string): SkillGroupKey {
  const key = category.trim().toLowerCase().replace(/\s+/g, "-");
  return CATEGORY_TO_GROUP[key] ?? "other";
}
