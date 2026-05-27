import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/app/generated/prisma/client";

/**
 * Prisma 7 requires a driver adapter at runtime. We use `@prisma/adapter-pg`
 * over the pooled Supabase connection (DATABASE_URL).
 *
 * The client is created lazily on first use (not at import time) so that
 * `next build` can import route modules to collect page data without
 * DATABASE_URL being present — the env var is only required when a query
 * actually runs at request time. A global singleton avoids exhausting
 * connections during dev hot-reloads and serverless reuse.
 */

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }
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
