import Link from "next/link";

import { LogoutButton } from "@/components/LogoutButton";
import { ButtonLink, PageShell, StatusBadge } from "@/components/ui";
import type { Prisma } from "@/app/generated/prisma/client";
import { SubmissionStatus } from "@/app/generated/prisma/enums";
import { requireAdminUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/config";
import { COURSES, COURSE_IDS, courseLabel } from "@/lib/courses";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin · Enrollments" };

const STATUS_VALUES = Object.values(SubmissionStatus);

function parseStatus(value?: string): SubmissionStatus | undefined {
  return STATUS_VALUES.includes(value as SubmissionStatus)
    ? (value as SubmissionStatus)
    : undefined;
}

function parseCourse(value?: string): string | undefined {
  return value && COURSE_IDS.includes(value) ? value : undefined;
}

export default async function AdminListPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; status?: string }>;
}) {
  const admin = await requireAdminUser();
  const params = await searchParams;
  const course = parseCourse(params.course);
  const status = parseStatus(params.status);

  const where: Prisma.SubmissionWhereInput = {};
  if (course) where.course = course;
  if (status) where.status = status;

  const [submissions, total] = await Promise.all([
    prisma.submission.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        referenceCode: true,
        fullName: true,
        email: true,
        course: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.submission.count(),
  ]);

  return (
    <PageShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/" className="text-sm font-semibold text-slate-500">
            {APP_NAME}
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Enrollments</h1>
          <p className="text-sm text-slate-500">
            Signed in as {admin} · {total} total
          </p>
        </div>
        <LogoutButton endpoint="/api/admin/logout" redirectTo="/admin/login" />
      </div>

      {/* Filters (GET form so the query lives in the URL). */}
      <form method="get" className="mb-5 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="course" className="text-xs font-medium text-slate-600">
            Course
          </label>
          <select
            id="course"
            name="course"
            defaultValue={course ?? ""}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All courses</option>
            {COURSES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="status" className="text-xs font-medium text-slate-600">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={status ?? ""}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            {STATUS_VALUES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Apply
        </button>
        {course || status ? (
          <Link
            href="/admin"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Clear
          </Link>
        ) : null}
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Course</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {submissions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No enrollments match the current filters.
                </td>
              </tr>
            ) : (
              submissions.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-medium text-slate-900">
                    {s.referenceCode}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {s.fullName}
                    </div>
                    <div className="text-xs text-slate-500">{s.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {courseLabel(s.course)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {s.createdAt.toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ButtonLink
                      href={`/admin/${s.id}`}
                      variant="secondary"
                      className="px-3 py-1.5"
                    >
                      View
                    </ButtonLink>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
}
