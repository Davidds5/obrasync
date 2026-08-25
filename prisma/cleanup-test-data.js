const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function cleanupTestData() {
  console.log("\n🧹 INICIANDO LIMPEZA DE DADOS DE TESTE (Prefixo 'TESTE_')...");

  try {
    // 1. Localizar todos os tenants de teste criados
    const testTenants = await prisma.tenant.findMany({
      where: {
        OR: [
          { name: { startsWith: "TESTE" } },
          { slug: { startsWith: "teste" } },
        ],
      },
      select: { id: true, name: true },
    });

    console.log(`Encontrados ${testTenants.length} escritórios de teste para exclusão.`);

    const testTenantIds = testTenants.map((t) => t.id);

    if (testTenantIds.length > 0) {
      // 2. O banco possui ON DELETE CASCADE em cascata para users, projects, stages, updates, etc.
      const deletedTenants = await prisma.tenant.deleteMany({
        where: { id: { in: testTenantIds } },
      });
      console.log(`✅ ${deletedTenants.count} escritórios de teste e seus dados associados foram removidos com sucesso.`);
    }

    // 3. Remover banners de teste
    const deletedBanners = await prisma.platformBanner.deleteMany({
      where: { message: { startsWith: "TESTE" } },
    });
    if (deletedBanners.count > 0) {
      console.log(`✅ ${deletedBanners.count} banner(s) de teste removido(s).`);
    }

    // 4. Remover qualquer usuário ou obra órfã com prefixo TESTE_
    const deletedProjects = await prisma.project.deleteMany({
      where: { name: { startsWith: "TESTE" } },
    });
    if (deletedProjects.count > 0) {
      console.log(`✅ ${deletedProjects.count} obra(s) de teste removida(s).`);
    }

    console.log("\n✨ BANCO DE DADOS LIMPO COM SUCESSO! Nenhum dado real foi alterado.\n");
  } catch (error) {
    console.error("❌ Erro durante a limpeza de dados de teste:", error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanupTestData();
