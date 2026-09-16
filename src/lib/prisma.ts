import { PrismaClient } from "@prisma/client";
import { getActiveTenantId } from "@/lib/tenant-context";

declare global {
  // eslint-disable-next-line no-var
  var prisma: ReturnType<typeof createPrismaClient> | undefined;
  // eslint-disable-next-line no-var
  var prismaAdmin: PrismaClient | undefined;
}

// 🛡️ Cliente Base: SEM filtro automático de tenant. Uso EXCLUSIVO do Super Admin.
export const prismaAdmin =
  global.prismaAdmin ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

function createPrismaClient() {
  const baseClient = prismaAdmin;

  return baseClient.$extends({
    name: "multi-tenant-auto-filter",
    query: {
      project: {
        async findMany({ args, query }) {
          const tenantId = getActiveTenantId();
          args.where = {
            deletedAt: null,
            ...args.where,
            ...(tenantId && { tenantId }),
          };
          return query(args);
        },
        async findFirst({ args, query }) {
          const tenantId = getActiveTenantId();
          args.where = {
            deletedAt: null,
            ...args.where,
            ...(tenantId && { tenantId }),
          };
          return query(args);
        },
        async count({ args, query }) {
          const tenantId = getActiveTenantId();
          args.where = {
            deletedAt: null,
            ...args.where,
            ...(tenantId && { tenantId }),
          };
          return query(args);
        },
      },
      user: {
        async findMany({ args, query }) {
          const tenantId = getActiveTenantId();
          if (tenantId) {
            args.where = { ...args.where, tenantId };
          }
          return query(args);
        },
        async findFirst({ args, query }) {
          const tenantId = getActiveTenantId();
          if (tenantId) {
            args.where = { ...args.where, tenantId };
          }
          return query(args);
        },
        async count({ args, query }) {
          const tenantId = getActiveTenantId();
          if (tenantId) {
            args.where = { ...args.where, tenantId };
          }
          return query(args);
        },
      },
      invite: {
        async findMany({ args, query }) {
          const tenantId = getActiveTenantId();
          if (tenantId) {
            args.where = { ...args.where, tenantId };
          }
          return query(args);
        },
        async findFirst({ args, query }) {
          const tenantId = getActiveTenantId();
          if (tenantId) {
            args.where = { ...args.where, tenantId };
          }
          return query(args);
        },
      },
    },
  });
}

export const prisma = global.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}

export default prisma;
