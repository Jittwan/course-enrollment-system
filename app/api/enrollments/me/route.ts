import { DocumentType } from "@/app/generated/prisma/enums";
import { getApplicantId } from "@/lib/auth";
import {
  fileFromForm,
  fileToBuffer,
  jsonError,
  jsonOk,
  zodFieldErrors,
} from "@/lib/http";
import { readMetadata, toJsonInput } from "@/lib/metadata";
import { prisma } from "@/lib/prisma";
import { removeObjects, uploadObject } from "@/lib/supabase";
import { buildStoragePath, validateUpload } from "@/lib/upload";
import { enrollmentEditSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const FILE_FIELDS: { key: string; type: DocumentType }[] = [
  { key: "profilePhoto", type: DocumentType.PROFILE_PHOTO },
  { key: "paymentSlip", type: DocumentType.PAYMENT_SLIP },
  { key: "studentId", type: DocumentType.STUDENT_ID },
];

export async function PATCH(request: Request) {
  const applicantId = await getApplicantId();
  if (!applicantId) {
    return jsonError("Please log in", 401);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError("Invalid form submission", 400);
  }

  const parsed = enrollmentEditSchema.safeParse({
    fullName: form.get("fullName"),
    email: form.get("email"),
    phone: form.get("phone"),
    course: form.get("course"),
    educationLevel: form.get("educationLevel"),
  });
  if (!parsed.success) {
    return jsonError(
      "Please fix the highlighted fields",
      422,
      zodFieldErrors(parsed.error),
    );
  }

  const existing = await prisma.submission.findUnique({
    where: { id: applicantId },
    include: { documents: true },
  });
  if (!existing) {
    return jsonError("Enrollment not found", 404);
  }

  // Optional file replacements: only fields that were actually re-uploaded.
  const replacements: { type: DocumentType; file: File }[] = [];
  const fileErrors: Record<string, string[]> = {};
  for (const { key, type } of FILE_FIELDS) {
    const file = fileFromForm(form, key);
    if (!file) continue; // not replacing this one
    const error = validateUpload(type, file);
    if (error) {
      fileErrors[key] = [error];
    } else {
      replacements.push({ type, file });
    }
  }
  if (Object.keys(fileErrors).length > 0) {
    return jsonError("Please fix the highlighted files", 422, fileErrors);
  }

  const { fullName, email, phone, course, educationLevel } = parsed.data;
  const metadata = readMetadata(existing.metadata);

  // Upload any new files first so a storage failure aborts before we mutate DB.
  const newlyUploaded: string[] = [];
  const oldPathsToRemove: string[] = [];
  try {
    const docWrites = await Promise.all(
      replacements.map(async ({ type, file }) => {
        const buffer = await fileToBuffer(file);
        const path = buildStoragePath(applicantId, type, file.type);
        await uploadObject(path, buffer, file.type);
        newlyUploaded.push(path);
        const previous = existing.documents.find((d) => d.type === type);
        if (previous && previous.storagePath !== path) {
          oldPathsToRemove.push(previous.storagePath);
        }
        return { type, path, file };
      }),
    );

    await prisma.$transaction([
      prisma.submission.update({
        where: { id: applicantId },
        data: {
          fullName,
          email,
          course,
          metadata: toJsonInput({ ...metadata, phone, educationLevel }),
        },
      }),
      ...docWrites.map(({ type, path, file }) =>
        prisma.submissionDocument.upsert({
          where: { submissionId_type: { submissionId: applicantId, type } },
          create: {
            submissionId: applicantId,
            type,
            storagePath: path,
            fileName: file.name,
            mimeType: file.type,
            size: file.size,
          },
          update: {
            storagePath: path,
            fileName: file.name,
            mimeType: file.type,
            size: file.size,
          },
        }),
      ),
    ]);
  } catch (err) {
    await removeObjects(newlyUploaded).catch(() => {});
    console.error("Enrollment update failed", err);
    return jsonError("Could not save your changes. Please try again.", 502);
  }

  // Best-effort cleanup of replaced files.
  await removeObjects(oldPathsToRemove).catch(() => {});
  return jsonOk({ ok: true });
}
