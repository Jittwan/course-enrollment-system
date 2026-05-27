import { redirect } from "next/navigation";

import { Card, PageShell } from "@/components/ui";
import { DocumentType } from "@/app/generated/prisma/enums";
import { getApplicantId } from "@/lib/auth";
import { COURSES, EDUCATION_LEVELS } from "@/lib/courses";
import { readMetadata } from "@/lib/metadata";
import {
  documentOfType,
  findSubmissionById,
  profilePhotoUrl,
} from "@/lib/submissions";

import { EditForm } from "./EditForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit enrollment" };

export default async function EditEnrollmentPage() {
  const id = await getApplicantId();
  if (!id) redirect("/login");

  const submission = await findSubmissionById(id);
  if (!submission) redirect("/login");

  const meta = readMetadata(submission.metadata);
  const photoUrl = await profilePhotoUrl(submission);

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold text-slate-900">Edit enrollment</h1>
        <p className="mt-1 mb-6 text-sm text-slate-600">
          Update your personal data or replace any uploaded file.
        </p>
        <Card>
          <EditForm
            initial={{
              fullName: submission.fullName,
              email: submission.email,
              phone: meta.phone,
              course: submission.course,
              educationLevel: meta.educationLevel,
            }}
            courses={COURSES}
            educationLevels={EDUCATION_LEVELS}
            currentPhotoUrl={photoUrl}
            documentNames={{
              paymentSlip: documentOfType(submission, DocumentType.PAYMENT_SLIP)
                ?.fileName,
              studentId: documentOfType(submission, DocumentType.STUDENT_ID)
                ?.fileName,
            }}
          />
        </Card>
      </div>
    </PageShell>
  );
}
