import { SiteHeader } from "@/components/SiteHeader";
import { Card, PageShell } from "@/components/ui";

import { AdminLoginForm } from "./AdminLoginForm";

export const metadata = { title: "Admin login" };

export default function AdminLoginPage() {
  return (
    <>
      <SiteHeader />
      <PageShell>
        <div className="mx-auto max-w-md">
          <h1 className="text-2xl font-bold text-slate-900">Admin login</h1>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            Sign in with the administrator credentials.
          </p>
          <Card>
            <AdminLoginForm />
          </Card>
        </div>
      </PageShell>
    </>
  );
}
