import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import type { OfficeRole } from "../../shared/office-hub";

// Unambiguous alphabet (no 0/O/1/I) for human-typed invite codes.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** A short, single-use invite code the boss hands to a new member. */
export function generateInviteCode(length = 8): string {
  const bytes = randomBytes(length);
  let code = "";
  for (let i = 0; i < length; i++) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

/** The hub's signing secret — generated once, persisted, never leaves the host. */
export function generateHubSecret(): string {
  return randomBytes(32).toString("hex");
}

export interface MemberTokenPayload {
  memberId: string;
  role: OfficeRole;
  issuedAt: number;
}

/**
 * Sign a member token: `<base64url(payload)>.<hmac>`. The role is baked in and
 * signed, so a tampered client cannot forge a higher role without the secret.
 */
export function signMemberToken(
  secret: string,
  payload: MemberTokenPayload,
): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

/** Verify + decode a member token. Returns null if the signature is invalid. */
export function verifyMemberToken(
  secret: string,
  token: string,
): MemberTokenPayload | null {
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as MemberTokenPayload;
    if (
      typeof parsed?.memberId !== "string" ||
      typeof parsed?.role !== "string"
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
