/**
 * App-wide constants for the Online Course Enrollment System.
 *
 * `NEXT_PUBLIC_APP_NAME` is read on both client and server; everything else is
 * server-only. Values are read lazily so the app builds even when an env var is
 * not set at build time.
 */

export const APP_NAME =
  process.env.NEXT_PUBLIC_APP_NAME ?? "Course Enrollment System";

export const APP_DESCRIPTION =
  "Enroll in a course, upload your documents, and track your application status.";

/** httpOnly session cookie names. */
export const APPLICANT_COOKIE = "enroll_session";
export const ADMIN_COOKIE = "admin_session";

/** Session lifetime in seconds (7 days). */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

/** Private Supabase Storage bucket for all uploaded files. */
export function storageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET ?? "enrollment-files";
}

/** Accepted image types for the profile photo. */
export const PHOTO_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/** Accepted types for supporting documents (payment slip / student ID). */
export const DOCUMENT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];
export const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024; // 10 MB

/** Signed-URL lifetime for viewing private files (seconds). */
export const SIGNED_URL_TTL = 60 * 10; // 10 minutes
