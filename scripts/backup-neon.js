const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function runBackup() {
  console.log("📦 Iniciando Rotina Automatizada de Backup das Tabelas ObraSync...");
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.join(__dirname, "..", "backups");

  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const backupFile = path.join(backupDir, `backup-obrasync-${timestamp}.json`);

  try {
    const [tenants, users, projects, stages, updates, documents] = await Promise.all([
      prisma.tenant.findMany(),
      prisma.user.findMany({ select: { id: true, tenantId: true, name: true, email: true, role: true, status: true, createdAt: true } }),
      prisma.project.findMany(),
      prisma.stage.findMany(),
      prisma.projectUpdate.findMany(),
      prisma.document.findMany(),
    ]);

    const backupData = {
      metadata: {
        exportedAt: new Date().toISOString(),
        version: "1.0",
        totalTenants: tenants.length,
        totalProjects: projects.length,
      },
      tenants,
      users,
      projects,
      stages,
      updates,
      documents,
    };

    fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2), "utf-8");
    console.log(`✅ Backup exportado com sucesso: ${backupFile}`);
    console.log(`📊 Total: ${tenants.length} escritórios, ${projects.length} obras, ${updates.length} relatos.`);
  } catch (error) {
    console.error("❌ Falha ao realizar backup:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  runBackup();
}

module.exports = { runBackup };
