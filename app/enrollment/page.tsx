import Link from "next/link";
import { redirect } from "next/navigation";

import { LogoutButton } from "@/components/LogoutButton";
import {
  ButtonLink,
  Card,
  PageShell,
  StatusBadge,
} from "@/components/ui";
import { SubmissionStatus } from "@/app/generated/prisma/enums";
import { getApplicantId } from "@/lib/auth";
import { APP_NAME } from "@/lib/config";
import { courseLabel, educationLevelLabel } from "@/lib/courses";
import { readMetadata } from "@/lib/metadata";
import {
  findSubmissionById,
  profilePhotoUrl,
  supportingDocumentViews,
} from "@/lib/submissions";
import { UPLOAD_RULES } from "@/lib/upload";

export const dynamic = "force-dynamic";
export const metadata = { title: "My enrollment" };

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col border-b border-slate-100 py-2 last:border-0 sm:flex-row sm:justify-between">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="text-sm text-slate-900">{value || "-"}</dd>
    </div>
  );
}

export default async function EnrollmentPage() {
  const id = await getApplicantId();
  if (!id) redirect("/login");

  const submission = await findSubmissionById(id);
  if (!submission) redirect("/login");

  const meta = readMetadata(submission.metadata);
  const photoUrl = await profilePhotoUrl(submission);
  const documents = await supportingDocumentViews(submission);

  return (
    <PageShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/" className="text-sm font-semibold text-slate-500">
            {APP_NAME}
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">My enrollment</h1>
        </div>
        <div className="flex items-center gap-3">
          <ButtonLink href="/enrollment/edit" variant="secondary">
            Edit details
          </ButtonLink>
          <LogoutButton endpoint="/api/auth/logout" redirectTo="/login" />
        </div>
      </div>

      {submission.status === SubmissionStatus.REJECTED && meta.adminNote ? (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span className="font-semibold">Reason: </span>
          {meta.adminNote}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                alt="Profile photo"
                className="h-32 w-32 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-full bg-slate-100 text-sm text-slate-400">
                No photo
              </div>
            )}
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              {submission.fullName}
            </h2>
            <p className="text-sm text-slate-500">{submission.email}</p>
            <div className="mt-3">
              <StatusBadge status={submission.status} />
            </div>
            <div className="mt-4 w-full rounded-lg bg-slate-50 px-3 py-2">
              <p className="text-xs text-slate-500">Reference code</p>
              <p className="font-mono text-lg font-bold tracking-wider text-blue-700">
                {submission.referenceCode}
              </p>
            </div>
          </div>
        </Card>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <h3 className="mb-3 text-base font-semibold text-slate-900">
              Personal details
            </h3>
            <dl>
              <DetailRow label="Full name" value={submission.fullName} />
              <DetailRow label="Email" value={submission.email} />
              <DetailRow label="Phone" value={meta.phone} />
              <DetailRow label="Course" value={courseLabel(submission.course)} />
              <DetailRow
                label="Education level"
                value={educationLevelLabel(meta.educationLevel)}
              />
              <DetailRow
                label="Submitted"
                value={submission.createdAt.toLocaleString()}
              />
            </dl>
          </Card>

          <Card>
            <h3 className="mb-3 text-base font-semibold text-slate-900">
              Uploaded documents
            </h3>
            {documents.length === 0 ? (
              <p className="text-sm text-slate-500">No documents uploaded.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <li
                    key={doc.type}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {UPLOAD_RULES[doc.type].label}
                      </p>
                      <p className="text-xs text-slate-500">{doc.fileName}</p>
                    </div>
                    <div className="flex gap-3 text-sm font-medium">
                      <a
                        href={doc.viewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        View
                      </a>
                      <a
                        href={doc.downloadUrl}
                        className="text-slate-600 hover:underline"
                      >
                        Download
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
