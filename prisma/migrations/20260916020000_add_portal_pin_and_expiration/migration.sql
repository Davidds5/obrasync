-- AlterTable
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "portalPin" TEXT;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "magicTokenExpiresAt" TIMESTAMP(3);
