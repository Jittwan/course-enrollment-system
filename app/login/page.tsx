import Link from "next/link";

import { SiteHeader } from "@/components/SiteHeader";
import { Card, PageShell } from "@/components/ui";

import { LoginForm } from "./LoginForm";

export const metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <PageShell>
        <div className="mx-auto max-w-md">
          <h1 className="text-2xl font-bold text-slate-900">
            View my enrollment
          </h1>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            Log in with the reference code and password from your enrollment.
          </p>
          <Card>
            <LoginForm />
          </Card>
          <p className="mt-4 text-center text-sm text-slate-600">
            Haven&apos;t enrolled yet?{" "}
            <Link href="/enroll" className="font-medium text-blue-600">
              Start enrollment
            </Link>
          </p>
        </div>
      </PageShell>
    </>
  );
}
