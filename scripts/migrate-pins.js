const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function migratePins() {
  console.log("🔒 Iniciando migração de dados: Criptografia de PINs de obras com bcrypt...");

  const projects = await prisma.project.findMany({
    where: {
      portalPin: {
        not: null,
      },
    },
    select: {
      id: true,
      name: true,
      portalPin: true,
    },
  });

  let migratedCount = 0;
  let alreadyHashedCount = 0;

  for (const project of projects) {
    if (!project.portalPin) continue;

    const pin = project.portalPin.trim();
    const isBcrypt = pin.startsWith("$2a$") || pin.startsWith("$2b$") || pin.startsWith("$2y$");

    if (isBcrypt) {
      alreadyHashedCount++;
      continue;
    }

    // PIN em texto puro legado: gera hash bcrypt com salt 10
    const hashed = await bcrypt.hash(pin, 10);
    await prisma.project.update({
      where: { id: project.id },
      data: { portalPin: hashed },
    });
    migratedCount++;
    console.log(`✅ Obra "${project.name}" (${project.id}): PIN migrado com sucesso para bcrypt.`);
  }

  console.log(`\n🎉 Migração de PINs concluída:`);
  console.log(`- Total de obras analisadas: ${projects.length}`);
  console.log(`- PINs migrados para bcrypt: ${migratedCount}`);
  console.log(`- PINs que já estavam criptografados: ${alreadyHashedCount}\n`);
}

migratePins()
  .catch((err) => {
    console.error("❌ Erro durante a migração de PINs:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

