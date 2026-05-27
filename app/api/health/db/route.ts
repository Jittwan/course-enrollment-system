import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

// TEMPORARY diagnostic endpoint. Reports DB connectivity + the effective
// sslmode/host (without leaking credentials). Remove once deployment is healthy.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.DATABASE_URL ?? "";
  const sslmode = url.match(/sslmode=([^&]+)/)?.[1] ?? "unset";
  const host = url.split("@")[1]?.split("/")[0] ?? "unset";
  const env = {
    hasDatabaseUrl: Boolean(url),
    sslmode,
    host,
    hasDirectUrl: Boolean(process.env.DIRECT_URL),
    hasSupabaseUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    hasServiceRoleKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    hasAuthSecret: Boolean(process.env.AUTH_SECRET),
  };

  try {
    const result = await prisma.$queryRaw`SELECT 1 as ok`;
    return NextResponse.json({ ok: true, env, result });
  } catch (e) {
    const err = e as Error;
    return NextResponse.json(
      {
        ok: false,
        env,
        error: {
          name: err.name,
          message: err.message,
          stack: err.stack?.split("\n").slice(0, 6),
        },
      },
      { status: 500 },
    );
  }
}
