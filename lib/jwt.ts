import { SignJWT, jwtVerify } from "jose";

/**
 * Pure JWT helpers (no Next.js request APIs) so they can be unit tested and
 * reused by both the applicant and admin session layers in lib/auth.ts.
 */

export type SessionRole = "applicant" | "admin";

export interface SessionClaims {
  role: SessionRole;
  /** Submission id for applicants; username for admins. */
  sub: string;
}

function secretKey(secret?: string): Uint8Array {
  // Fall back to SUPABASE_JWT_SECRET (injected by the Supabase Vercel
  // integration) so sessions work even when AUTH_SECRET is not set.
  const value =
    secret ?? process.env.AUTH_SECRET ?? process.env.SUPABASE_JWT_SECRET;
  if (!value) {
    throw new Error("AUTH_SECRET is not set");
  }
  return new TextEncoder().encode(value);
}

export async function signSession(
  claims: SessionClaims,
  opts: { secret?: string; expiresIn?: string | number } = {},
): Promise<string> {
  return new SignJWT({ role: claims.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setExpirationTime(opts.expiresIn ?? "7d")
    .sign(secretKey(opts.secret));
}

/** Returns the claims, or `null` if the token is invalid, tampered or expired. */
export async function verifySession(
  token: string,
  opts: { secret?: string } = {},
): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(opts.secret));
    const role = payload.role;
    const sub = payload.sub;
    if ((role !== "applicant" && role !== "admin") || typeof sub !== "string") {
      return null;
    }
    return { role, sub };
  } catch {
    return null;
  }
}
