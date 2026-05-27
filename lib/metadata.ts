import type { Prisma } from "@/app/generated/prisma/client";

/**
 * Shape of the topic-specific data we keep in `Submission.metadata` (Json).
 * These fields are only shown on detail pages / the PDF, so per the exam's
 * database rules they are NOT promoted to real columns.
 */
export interface SubmissionMetadata {
  phone: string;
  educationLevel: string;
  /** Optional note left by an admin (e.g. reason for rejection). */
  adminNote?: string;
  /** ISO timestamp of the last admin decision. */
  reviewedAt?: string;
  /** Admin username who made the last decision. */
  reviewedBy?: string;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** Safely read metadata out of the Prisma Json column. */
export function readMetadata(
  value: Prisma.JsonValue | null | undefined,
): SubmissionMetadata {
  const obj =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  return {
    phone: asString(obj.phone),
    educationLevel: asString(obj.educationLevel),
    adminNote: typeof obj.adminNote === "string" ? obj.adminNote : undefined,
    reviewedAt: typeof obj.reviewedAt === "string" ? obj.reviewedAt : undefined,
    reviewedBy: typeof obj.reviewedBy === "string" ? obj.reviewedBy : undefined,
  };
}

/** Convert metadata to a value Prisma accepts for a Json column write. */
export function toJsonInput(meta: SubmissionMetadata): Prisma.InputJsonValue {
  return { ...meta } as Prisma.InputJsonValue;
}
