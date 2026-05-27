import { DocumentType } from "@/app/generated/prisma/enums";
import { getAdminUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/config";
import {
  courseLabel,
  educationLevelLabel,
  statusLabel,
} from "@/lib/courses";
import { jsonError } from "@/lib/http";
import { readMetadata } from "@/lib/metadata";
import { buildConfirmationPdf, type PdfPhoto } from "@/lib/pdf";
import { prisma } from "@/lib/prisma";
import { downloadObject } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminUser();
  if (!admin) {
    return jsonError("Please log in", 401);
  }

  const { id } = await ctx.params;
  const submission = await prisma.submission.findUnique({
    where: { id },
    include: { documents: true },
  });
  if (!submission) {
    return jsonError("Enrollment not found", 404);
  }

  const meta = readMetadata(submission.metadata);

  // Embed the profile photo when present (best effort).
  let photo: PdfPhoto | null = null;
  const photoDoc = submission.documents.find(
    (d) => d.type === DocumentType.PROFILE_PHOTO,
  );
  if (photoDoc) {
    try {
      photo = {
        buffer: await downloadObject(photoDoc.storagePath),
        mimeType: photoDoc.mimeType,
      };
    } catch {
      photo = null;
    }
  }

  const pdf = await buildConfirmationPdf({
    appName: APP_NAME,
    referenceCode: submission.referenceCode,
    statusLabel: statusLabel(submission.status),
    fullName: submission.fullName,
    email: submission.email,
    phone: meta.phone,
    courseLabel: courseLabel(submission.course),
    educationLevelLabel: educationLevelLabel(meta.educationLevel),
    submittedAt: submission.createdAt,
    reviewedAt: meta.reviewedAt,
    adminNote: meta.adminNote,
    photo,
  });

  return new Response(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="enrollment-${submission.referenceCode}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
