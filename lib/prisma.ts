import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/app/generated/prisma/client";

/**
 * Prisma 7 requires a driver adapter at runtime. We use `@prisma/adapter-pg`
 * over the pooled Supabase connection.
 *
 * Connection string resolution (in priority order) lets the app work both with
 * our own `DATABASE_URL` and with the variables the Supabase Vercel
 * integration injects automatically (`POSTGRES_PRISMA_URL` / `POSTGRES_URL`).
 *
 * `forceNoVerifySsl` rewrites the connection string to `sslmode=no-verify`:
 * `pg` 8.21 treats `sslmode=require` as `verify-full`, which rejects Supabase's
 * certificate chain ("self-signed certificate in certificate chain"). Passing
 * an `ssl` option does NOT override the string's sslmode, so we normalize it.
 *
 * The client is created lazily on first use (not at import time) so that
 * `next build` can import route modules without any DB env present.
 */

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function resolveConnectionString(): string {
  const url =
    process.env.DATABASE_URL ??
    process.env.POSTGRES_PRISMA_URL ??
    process.env.POSTGRES_URL;
  if (!url) {
    throw new Error(
      "No database connection string set (DATABASE_URL / POSTGRES_PRISMA_URL / POSTGRES_URL)",
    );
  }
  return url;
}

function forceNoVerifySsl(url: string): string {
  if (/[?&]sslmode=/i.test(url)) {
    return url.replace(/([?&])sslmode=[^&]*/i, "$1sslmode=no-verify");
  }
  return url + (url.includes("?") ? "&" : "?") + "sslmode=no-verify";
}

function createPrismaClient(): PrismaClient {
  const connectionString = forceNoVerifySsl(resolveConnectionString());
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

function getClient(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }
  return globalForPrisma.prisma;
}

// Proxy defers client construction until the first property access (a query),
// keeping module import side-effect free.
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getClient();
    const value = Reflect.get(client as object, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
