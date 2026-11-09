-- AlterTable
ALTER TABLE "tenants" ADD COLUMN IF NOT EXISTS "pastDueSince" TIMESTAMP(3);

