import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, timingSafeEqual } from "node:crypto";

import {
  ADMIN_COOKIE,
  APPLICANT_COOKIE,
  SESSION_MAX_AGE,
} from "@/lib/config";
import { signSession, verifySession } from "@/lib/jwt";

/**
 * Session layer that bridges the pure JWT helpers (lib/jwt.ts) with Next.js
 * httpOnly cookies. Applicants are identified by their submission id; the admin
 * is identified by the configured username.
 */

const baseCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE,
};

export async function startApplicantSession(submissionId: string): Promise<void> {
  const token = await signSession({ role: "applicant", sub: submissionId });
  const store = await cookies();
  store.set(APPLICANT_COOKIE, token, baseCookie);
}

export async function startAdminSession(username: string): Promise<void> {
  const token = await signSession({ role: "admin", sub: username });
  const store = await cookies();
  store.set(ADMIN_COOKIE, token, baseCookie);
}

export async function clearApplicantSession(): Promise<void> {
  (await cookies()).delete(APPLICANT_COOKIE);
}

export async function clearAdminSession(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
}

/** Returns the logged-in applicant's submission id, or null. */
export async function getApplicantId(): Promise<string | null> {
  const token = (await cookies()).get(APPLICANT_COOKIE)?.value;
  if (!token) return null;
  const claims = await verifySession(token);
  return claims?.role === "applicant" ? claims.sub : null;
}

/** Returns the logged-in admin username, or null. */
export async function getAdminUser(): Promise<string | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const claims = await verifySession(token);
  return claims?.role === "admin" ? claims.sub : null;
}

/** For pages: redirect to login when there is no applicant session. */
export async function requireApplicantId(): Promise<string> {
  const id = await getApplicantId();
  if (!id) redirect("/login");
  return id;
}

/** For pages: redirect to admin login when there is no admin session. */
export async function requireAdminUser(): Promise<string> {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  return user;
}

/** Constant-time string compare that does not leak length differences. */
function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** Validates admin credentials against the values configured in .env. */
export function verifyAdminCredentials(
  username: string,
  password: string,
): boolean {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPass) {
    throw new Error("ADMIN_USERNAME / ADMIN_PASSWORD are not configured");
  }
  // Evaluate both comparisons to keep timing independent of which one fails.
  const userOk = safeEqual(username, expectedUser);
  const passOk = safeEqual(password, expectedPass);
  return userOk && passOk;
}
