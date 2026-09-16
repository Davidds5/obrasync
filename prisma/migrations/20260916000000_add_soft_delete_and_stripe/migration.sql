-- AlterTable
ALTER TABLE "tenants" ADD COLUMN IF NOT EXISTS "stripeCustomerId" TEXT;
ALTER TABLE "tenants" ADD COLUMN IF NOT EXISTS "stripeSubscriptionId" TEXT;

-- AlterTable
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "deletedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "projects_tenantId_deletedAt_idx" ON "projects"("tenantId", "deletedAt");
