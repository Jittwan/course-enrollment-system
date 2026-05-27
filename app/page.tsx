import { SiteHeader } from "@/components/SiteHeader";
import { ButtonLink, Card, PageShell } from "@/components/ui";
import { APP_NAME } from "@/lib/config";
import { COURSES } from "@/lib/courses";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <PageShell>
        <section className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {APP_NAME}
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Apply for a course online: fill in your details, upload your profile
            photo, payment slip and student ID, then track your application with
            your reference code.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <ButtonLink href="/enroll">Start enrollment</ButtonLink>
            <ButtonLink href="/login" variant="secondary">
              View my enrollment
            </ButtonLink>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Available courses
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COURSES.map((course) => (
              <Card key={course.id}>
                <h3 className="font-semibold text-slate-900">{course.label}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Open for enrollment
                </p>
              </Card>
            ))}
          </div>
        </section>
      </PageShell>
    </>
  );
}
