import Link from "next/link";

import { APP_NAME } from "@/lib/config";

/** Top navigation shown on the public-facing pages. */
export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="text-base font-bold text-slate-900">
          {APP_NAME}
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-slate-600">
          <Link href="/enroll" className="hover:text-slate-900">
            Enroll
          </Link>
          <Link href="/login" className="hover:text-slate-900">
            My enrollment
          </Link>
          <Link href="/admin/login" className="hover:text-slate-900">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
