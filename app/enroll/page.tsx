import { SiteHeader } from "@/components/SiteHeader";
import { PageShell } from "@/components/ui";
import { COURSES, EDUCATION_LEVELS } from "@/lib/courses";

import { EnrollForm } from "./EnrollForm";

export const metadata = {
  title: "Enroll",
};

export default function EnrollPage() {
  return (
    <>
      <SiteHeader />
      <PageShell>
        <div className="mx-auto max-w-3xl">
          <h1 className="text-2xl font-bold text-slate-900">
            Course enrollment
          </h1>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            Complete the form and upload your documents. You will receive a
            reference code to track your application.
          </p>
          <EnrollForm courses={COURSES} educationLevels={EDUCATION_LEVELS} />
        </div>
      </PageShell>
    </>
  );
}
