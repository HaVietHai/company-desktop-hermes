// Derive a filesystem/CLI-safe profile id (slug) from a free-form display name.
// Agent display names may contain Vietnamese diacritics, spaces, and mixed
// case; the underlying Hermes profile id must match
// /^[a-z0-9_][a-z0-9_-]{0,63}$/ (see src/main/utils.ts). The accented name is
// kept separately as the profile's displayName (profile-meta).
export function slugifyProfileName(input: string): string {
  const slug = input
    .normalize("NFD") // split accented letters into base + combining marks
    .replace(/[̀-ͯ]/g, "") // drop the combining marks
    .replace(/[đĐ]/g, "d") // Vietnamese đ has no NFD decomposition
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-") // anything else -> hyphen
    .replace(/-+/g, "-") // collapse runs of hyphens
    .replace(/^-+/, ""); // id cannot start with a hyphen
  return slug.slice(0, 64).replace(/[-_]+$/, "");
}
