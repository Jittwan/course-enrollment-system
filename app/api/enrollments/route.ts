import { Prisma } from "@/app/generated/prisma/client";
import { DocumentType, SubmissionStatus } from "@/app/generated/prisma/enums";
import {
  fileFromForm,
  fileToBuffer,
  jsonError,
  jsonOk,
  zodFieldErrors,
} from "@/lib/http";
import { toJsonInput } from "@/lib/metadata";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import {
  generateReferenceCode,
} from "@/lib/reference";
import { removeObjects, uploadObject } from "@/lib/supabase";
import { buildStoragePath, validateUpload } from "@/lib/upload";
import { enrollmentCreateSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// (file key in the form -> document type)
const FILE_FIELDS: { key: string; type: DocumentType }[] = [
  { key: "profilePhoto", type: DocumentType.PROFILE_PHOTO },
  { key: "paymentSlip", type: DocumentType.PAYMENT_SLIP },
  { key: "studentId", type: DocumentType.STUDENT_ID },
];

async function createWithUniqueReference(data: {
  passwordHash: string;
  fullName: string;
  email: string;
  course: string;
  metadata: Prisma.InputJsonValue;
}) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const referenceCode = generateReferenceCode();
    try {
      return await prisma.submission.create({
        data: {
          referenceCode,
          status: SubmissionStatus.PENDING,
          ...data,
        },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        continue; // reference code collision, try again
      }
      throw err;
    }
  }
  throw new Error("Could not allocate a unique reference code");
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError("Invalid form submission", 400);
  }

  // Validate the text fields.
  const parsed = enrollmentCreateSchema.safeParse({
    fullName: form.get("fullName"),
    email: form.get("email"),
    phone: form.get("phone"),
    course: form.get("course"),
    educationLevel: form.get("educationLevel"),
    password: form.get("password"),
  });
  if (!parsed.success) {
    return jsonError("Please fix the highlighted fields", 422, zodFieldErrors(parsed.error));
  }

  // Validate the three required uploads up front.
  const files: { type: DocumentType; file: File }[] = [];
  const fileErrors: Record<string, string[]> = {};
  for (const { key, type } of FILE_FIELDS) {
    const file = fileFromForm(form, key);
    const error = validateUpload(type, file ?? { type: "", size: 0, name: "" });
    if (error || !file) {
      fileErrors[key] = [error ?? "This file is required"];
    } else {
      files.push({ type, file });
    }
  }
  if (Object.keys(fileErrors).length > 0) {
    return jsonError("Please fix the highlighted files", 422, fileErrors);
  }

  const { fullName, email, phone, course, educationLevel, password } =
    parsed.data;

  const submission = await createWithUniqueReference({
    passwordHash: await hashPassword(password),
    fullName,
    email,
    course,
    metadata: toJsonInput({ phone, educationLevel }),
  });

  // Upload files, then record them. Roll everything back on failure so we
  // never leave a half-created enrollment behind.
  const uploadedPaths: string[] = [];
  try {
    const documents = await Promise.all(
      files.map(async ({ type, file }) => {
        const buffer = await fileToBuffer(file);
        const path = buildStoragePath(submission.id, type, file.type);
        await uploadObject(path, buffer, file.type);
        uploadedPaths.push(path);
        return {
          submissionId: submission.id,
          type,
          storagePath: path,
          fileName: file.name,
          mimeType: file.type,
          size: file.size,
        };
      }),
    );
    await prisma.submissionDocument.createMany({ data: documents });
  } catch (err) {
    await removeObjects(uploadedPaths).catch(() => {});
    await prisma.submission.delete({ where: { id: submission.id } }).catch(() => {});
    console.error("Enrollment upload failed", err);
    return jsonError("Could not upload your files. Please try again.", 502);
  }

  return jsonOk({ referenceCode: submission.referenceCode }, 201);
}
