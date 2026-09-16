-- CreateIndex
CREATE INDEX IF NOT EXISTS "projects_tenantId_status_idx" ON "projects"("tenantId", "status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "project_updates_projectId_visibleToClient_createdAt_idx" ON "project_updates"("projectId", "visibleToClient", "createdAt" DESC);
