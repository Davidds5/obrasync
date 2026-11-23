const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  try {
    const tenantsCount = await prisma.tenant.count();
    const usersCount = await prisma.user.count();
    const projectsCount = await prisma.project.count();
    const stagesCount = await prisma.stage.count();
    const updatesCount = await prisma.projectUpdate.count();
    const documentsCount = await prisma.document.count();
    const logsCount = await prisma.accessLog.count();

    console.log('=== CONTAGEM DE REGISTROS NO BANCO ATUAL ===');
    console.log('Tenants (Escritórios):', tenantsCount);
    console.log('Users (Usuários):', usersCount);
    console.log('Projects (Obras):', projectsCount);
    console.log('Stages (Etapas):', stagesCount);
    console.log('ProjectUpdates (Relatos):', updatesCount);
    console.log('Documents (Documentos):', documentsCount);
    console.log('AccessLogs:', logsCount);

    if (tenantsCount > 0) {
      const tenants = await prisma.tenant.findMany({
        select: { id: true, name: true, slug: true, plan: true, status: true, createdAt: true }
      });
      console.log('\n=== LISTA DE TENANTS ENCONTRADOS ===');
      console.log(JSON.stringify(tenants, null, 2));
    }

    if (usersCount > 0) {
      const users = await prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, tenantId: true, createdAt: true }
      });
      console.log('\n=== LISTA DE USUÁRIOS ENCONTRADOS ===');
      console.log(JSON.stringify(users, null, 2));
    }

    if (projectsCount > 0) {
      const projects = await prisma.project.findMany({
        select: { id: true, name: true, tenantId: true, createdAt: true }
      });
      console.log('\n=== LISTA DE OBRAS ENCONTRADAS ===');
      console.log(JSON.stringify(projects, null, 2));
    }
  } catch (err) {
    console.error('Erro na consulta:', err);
  } finally {
    await prisma.$disconnect();
  }
}

check();
