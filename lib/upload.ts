import { DocumentType } from "@/app/generated/prisma/enums";
import {
  DOCUMENT_MAX_BYTES,
  DOCUMENT_MIME_TYPES,
  PHOTO_MAX_BYTES,
  PHOTO_MIME_TYPES,
} from "@/lib/config";

/**
 * Upload rules and validation for the three file kinds. Kept as pure functions
 * over a minimal `{ type, size, name }` shape so they can be unit tested
 * without constructing real browser `File` objects.
 */

export interface UploadRule {
  label: string;
  mimeTypes: string[];
  maxBytes: number;
}

export const UPLOAD_RULES: Record<DocumentType, UploadRule> = {
  [DocumentType.PROFILE_PHOTO]: {
    label: "Profile photo",
    mimeTypes: PHOTO_MIME_TYPES,
    maxBytes: PHOTO_MAX_BYTES,
  },
  [DocumentType.PAYMENT_SLIP]: {
    label: "Payment slip",
    mimeTypes: DOCUMENT_MIME_TYPES,
    maxBytes: DOCUMENT_MAX_BYTES,
  },
  [DocumentType.STUDENT_ID]: {
    label: "Student ID",
    mimeTypes: DOCUMENT_MIME_TYPES,
    maxBytes: DOCUMENT_MAX_BYTES,
  },
};

export interface FileLike {
  type: string;
  size: number;
  name: string;
}

function megabytes(bytes: number): number {
  return Math.round(bytes / (1024 * 1024));
}

/** Returns an error message, or `null` when the file is acceptable. */
export function validateUpload(type: DocumentType, file: FileLike): string | null {
  const rule = UPLOAD_RULES[type];
  if (!file || file.size === 0) {
    return `${rule.label} is required`;
  }
  if (!rule.mimeTypes.includes(file.type)) {
    return `${rule.label} must be one of: ${rule.mimeTypes.join(", ")}`;
  }
  if (file.size > rule.maxBytes) {
    return `${rule.label} must be smaller than ${megabytes(rule.maxBytes)} MB`;
  }
  return null;
}

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

export function extensionForMime(mime: string): string {
  return EXT_BY_MIME[mime] ?? "bin";
}

const SLUG_BY_TYPE: Record<DocumentType, string> = {
  [DocumentType.PROFILE_PHOTO]: "profile-photo",
  [DocumentType.PAYMENT_SLIP]: "payment-slip",
  [DocumentType.STUDENT_ID]: "student-id",
};

/** Object path inside the storage bucket, namespaced by submission. */
export function buildStoragePath(
  submissionId: string,
  type: DocumentType,
  mime: string,
): string {
  const ext = extensionForMime(mime);
  return `${submissionId}/${SLUG_BY_TYPE[type]}-${Date.now()}.${ext}`;
}
