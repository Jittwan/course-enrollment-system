import type { Prisma } from "@/app/generated/prisma/client";
import { DocumentType } from "@/app/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { createSignedDownloadUrl, createSignedUrl } from "@/lib/supabase";

/**
 * Server-only data-access helpers shared by the applicant and admin pages.
 */

export type SubmissionWithDocuments = Prisma.SubmissionGetPayload<{
  include: { documents: true };
}>;

export function findSubmissionById(
  id: string,
): Promise<SubmissionWithDocuments | null> {
  return prisma.submission.findUnique({
    where: { id },
    include: { documents: true },
  });
}

export function findSubmissionByReference(
  referenceCode: string,
): Promise<SubmissionWithDocuments | null> {
  return prisma.submission.findUnique({
    where: { referenceCode },
    include: { documents: true },
  });
}

export function documentOfType(
  submission: SubmissionWithDocuments,
  type: DocumentType,
): SubmissionWithDocuments["documents"][number] | undefined {
  return submission.documents.find((doc) => doc.type === type);
}

/** Signed (inline-viewable) URL for the applicant's profile photo, if any. */
export async function profilePhotoUrl(
  submission: SubmissionWithDocuments,
): Promise<string | null> {
  const photo = documentOfType(submission, DocumentType.PROFILE_PHOTO);
  if (!photo) return null;
  return createSignedUrl(photo.storagePath);
}

export interface DocumentView {
  type: DocumentType;
  fileName: string;
  mimeType: string;
  viewUrl: string;
  downloadUrl: string;
}

/** Build signed view/download URLs for the supporting documents. */
export async function supportingDocumentViews(
  submission: SubmissionWithDocuments,
): Promise<DocumentView[]> {
  const docs = submission.documents.filter(
    (doc) => doc.type !== DocumentType.PROFILE_PHOTO,
  );
  return Promise.all(
    docs.map(async (doc) => ({
      type: doc.type,
      fileName: doc.fileName,
      mimeType: doc.mimeType,
      viewUrl: await createSignedUrl(doc.storagePath),
      downloadUrl: await createSignedDownloadUrl(doc.storagePath, doc.fileName),
    })),
  );
}
