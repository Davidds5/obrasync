-- AlterTable
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "termsAcceptedAt" TIMESTAMP(3);
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "termsVersion" TEXT;

-- CreateTable
CREATE TABLE IF NOT EXISTS "pending_asset_cleanups" (
    "id" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "assetType" TEXT NOT NULL DEFAULT 'image',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pending_asset_cleanups_pkey" PRIMARY KEY ("id")
);

