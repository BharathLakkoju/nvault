import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * A single PrismaClient per warm serverless instance (and per HMR reload in
 * dev). Creating a new client per request would exhaust the database's
 * connection pool under serverless concurrency.
 *
 * Prisma 7 connects through a driver adapter rather than a schema `url`.
 * DATABASE_URL is the pooled connection string (PgBouncer / Neon pooler on
 * Vercel); `prisma migrate` uses the unpooled DIRECT_DATABASE_URL via
 * prisma.config.ts.
 */
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaAdapter?: PrismaPg;
};

const adapter =
  globalForPrisma.prismaAdapter ??
  new PrismaPg({ connectionString: process.env.DATABASE_URL });

function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

/** Delegates added after a schema change — used to detect a stale cached client in dev. */
function clientHasCurrentSchema(client: PrismaClient): boolean {
  return "deviceAuthRequest" in client;
}

function resolvePrismaClient(): PrismaClient {
  const cached = globalForPrisma.prisma;
  if (cached && clientHasCurrentSchema(cached)) return cached;

  if (cached && process.env.NODE_ENV !== "production") {
    void cached.$disconnect().catch(() => {});
    globalForPrisma.prisma = undefined;
  }

  const client = createPrismaClient();
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaAdapter = adapter;
  }
  return client;
}

export const db = resolvePrismaClient();
