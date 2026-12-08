import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const REQUIRED_MODELS = [
  "userSecurityCredential",
  "userSettingsNavigationHub",
  "fundingSourcePriorityItem",
  "supportTicketCategory",
  "withdrawMethod",
  "unifiedTransaction",
  "treeDonation",
  "pdamTransaction",
] as const;

function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

function isClientCurrent(client: PrismaClient | undefined): client is PrismaClient {
  if (!client) return false;
  const record = client as unknown as Record<string, unknown>;
  return REQUIRED_MODELS.every(
    (model) => typeof record[model] === "object" && record[model] !== null
  );
}

export const prisma = isClientCurrent(globalForPrisma.prisma)
  ? globalForPrisma.prisma
  : createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
