import Link from "next/link";
import { notFound } from "next/navigation";

import { Card, PageShell, StatusBadge } from "@/components/ui";
import { requireAdminUser } from "@/lib/auth";
import { courseLabel, educationLevelLabel } from "@/lib/courses";
import { readMetadata } from "@/lib/metadata";
import {
  findSubmissionById,
  profilePhotoUrl,
  supportingDocumentViews,
} from "@/lib/submissions";
import { UPLOAD_RULES } from "@/lib/upload";

import { ReviewActions } from "./ReviewActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin · Enrollment detail" };

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col border-b border-slate-100 py-2 last:border-0 sm:flex-row sm:justify-between">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="text-sm text-slate-900">{value || "-"}</dd>
    </div>
  );
}

export default async function AdminDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminUser();
  const { id } = await params;

  const submission = await findSubmissionById(id);
  if (!submission) notFound();

  const meta = readMetadata(submission.metadata);
  const photoUrl = await profilePhotoUrl(submission);
  const documents = await supportingDocumentViews(submission);

  return (
    <PageShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin" className="text-sm font-semibold text-slate-500">
            ← Back to enrollments
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            {submission.fullName}
          </h1>
          <p className="font-mono text-sm text-blue-700">
            {submission.referenceCode}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={submission.status} />
          <a
            href={`/api/admin/enrollments/${submission.id}/pdf`}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Download PDF
          </a>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                alt={`Profile photo of ${submission.fullName}`}
                className="h-36 w-36 rounded-lg border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-36 w-36 items-center justify-center rounded-lg bg-slate-100 text-sm text-slate-400">
                No photo
              </div>
            )}
            <p className="mt-3 text-sm font-medium text-slate-500">
              Profile photo
            </p>
          </div>
        </Card>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <h3 className="mb-3 text-base font-semibold text-slate-900">
              Applicant details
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
              {meta.reviewedAt ? (
                <DetailRow
                  label="Last reviewed"
                  value={`${new Date(meta.reviewedAt).toLocaleString()}${
                    meta.reviewedBy ? ` by ${meta.reviewedBy}` : ""
                  }`}
                />
              ) : null}
            </dl>
          </Card>

          <Card>
            <h3 className="mb-3 text-base font-semibold text-slate-900">
              Documents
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

          <Card>
            <h3 className="mb-3 text-base font-semibold text-slate-900">
              Review decision
            </h3>
            <ReviewActions
              submissionId={submission.id}
              currentNote={meta.adminNote}
            />
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
