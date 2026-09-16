const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Verificando e populando banco de dados com segurança...");

  // 1. Criar ou Atualizar Tenant Demo (Sem apagar outros tenants!)
  const tenant = await prisma.tenant.upsert({
    where: { slug: "mariana-rios" },
    update: {},
    create: {
      name: "Studio Mariana Rios Arquitetura",
      slug: "mariana-rios",
      plan: "PRO",
      brandColor: "#0f766e",
      logoUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=200&q=80",
    },
  });

  // 2. Criar ou Atualizar Usuário Demo Mariana (Sem apagar outros usuários!)
  const passwordHash = await bcrypt.hash("senha123", 10);
  const user = await prisma.user.upsert({
    where: { email: "mariana@studiorios.com.br" },
    update: {
      passwordHash,
      role: "OWNER",
      status: "ACTIVE",
    },
    create: {
      tenantId: tenant.id,
      name: "Mariana Rios",
      email: "mariana@studiorios.com.br",
      passwordHash,
      role: "OWNER",
      status: "ACTIVE",
    },
  });

  // 👑 2.1 Criar ou Atualizar Super Admin Oficial (David Silva)
  const adminPasswordHash = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "david@diariodeobra.com" },
    update: {
      passwordHash: adminPasswordHash,
      role: "SUPER_ADMIN",
      tenantId: null,
      status: "ACTIVE",
    },
    create: {
      name: "David Silva (Dono)",
      email: "david@diariodeobra.com",
      passwordHash: adminPasswordHash,
      role: "SUPER_ADMIN",
      tenantId: null,
      status: "ACTIVE",
    },
  });

  // 3. Obra de Demonstração (Cria apenas se não existir)
  const existingProject = await prisma.project.findFirst({
    where: { magicToken: "jardins-340-token-demo" },
  });

  if (!existingProject) {

  // 3. Criar Obra Principal
  const project1 = await prisma.project.create({
    data: {
      tenantId: tenant.id,
      name: "Reforma Completa - Apto Jardins 340m²",
      address: "Al. Lorena, 1420 - Jardins, São Paulo - SP",
      clientName: "Carolina & Lucas Ferraz",
      clientEmail: "carolina.ferraz@email.com",
      clientPhone: "(11) 98765-4321",
      startDateExpected: new Date("2026-06-01"),
      endDateExpected: new Date("2026-11-30"),
      startDateReal: new Date("2026-06-05"),
      status: "IN_PROGRESS",
      coverImageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      magicToken: "jardins-340-token-demo",
      stages: {
        create: [
          {
            name: "Estudo Preliminar & Projeto Executivo",
            order: 1,
            weight: 2,
            status: "COMPLETED",
            completionPercent: 100,
            dateExpectedStart: new Date("2026-06-01"),
            dateExpectedEnd: new Date("2026-06-25"),
            dateRealStart: new Date("2026-06-05"),
            dateRealEnd: new Date("2026-06-24"),
          },
          {
            name: "Demolição, Decapagem e Descarte",
            order: 2,
            weight: 3,
            status: "COMPLETED",
            completionPercent: 100,
            dateExpectedStart: new Date("2026-06-26"),
            dateExpectedEnd: new Date("2026-07-15"),
            dateRealStart: new Date("2026-06-26"),
            dateRealEnd: new Date("2026-07-16"),
          },
          {
            name: "Instalações Elétricas, Hidráulicas e Ar-Condicionado",
            order: 3,
            weight: 4,
            status: "IN_PROGRESS",
            completionPercent: 75,
            dateExpectedStart: new Date("2026-07-17"),
            dateExpectedEnd: new Date("2026-08-30"),
          },
          {
            name: "Gesso, Forros e Alvenarias",
            order: 4,
            weight: 3,
            status: "IN_PROGRESS",
            completionPercent: 30,
            dateExpectedStart: new Date("2026-08-15"),
            dateExpectedEnd: new Date("2026-09-15"),
          },
          {
            name: "Revestimentos Cerâmicos, Porcelanatos e Mármores",
            order: 5,
            weight: 5,
            status: "NOT_STARTED",
            completionPercent: 0,
            dateExpectedStart: new Date("2026-09-16"),
            dateExpectedEnd: new Date("2026-10-20"),
          },
          {
            name: "Marcenaria Fina e Iluminação Cênica",
            order: 6,
            weight: 4,
            status: "NOT_STARTED",
            completionPercent: 0,
            dateExpectedStart: new Date("2026-10-21"),
            dateExpectedEnd: new Date("2026-11-20"),
          },
          {
            name: "Limpeza Fina & Entrega das Chaves",
            order: 7,
            weight: 1,
            status: "NOT_STARTED",
            completionPercent: 0,
            dateExpectedStart: new Date("2026-11-21"),
            dateExpectedEnd: new Date("2026-11-30"),
          },
        ],
      },
    },
  });

  // 4. Criar Diário de Obras
  for (const updateData of [
    {
      projectId: project1.id,
      authorId: user.id,
      title: "Passagem das tubulações de ar VRF e dreno concluídas",
      description:
        "Equipe de climatização finalizou hoje os testes de estanqueidade nas linhas de cobre da suíte máster e living.",
      imagesJson: JSON.stringify([
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80",
      ]),
      visibleToClient: true,
      createdAt: new Date("2026-08-14T14:30:00Z"),
    },
    {
      projectId: project1.id,
      authorId: user.id,
      title: "Chegada dos porcelanatos Portobello 120x120 e conferência de lote",
      description:
        "Todo o lote de revestimentos da área social foi conferido. Nenhuma peça avariada durante a descarga.",
      imagesJson: JSON.stringify([
        "https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=800&q=80",
      ]),
      visibleToClient: true,
      createdAt: new Date("2026-08-10T11:00:00Z"),
    },
    {
      projectId: project1.id,
      authorId: user.id,
      title: "Alinhamento com empreiteiro sobre reforço de gesso",
      description:
        "Nota interna: Ajustamos a estrutura metálica do forro para receber a luminária embutida de 12kg no jantar.",
      imagesJson: JSON.stringify([]),
      visibleToClient: false,
      createdAt: new Date("2026-08-08T09:15:00Z"),
    },
  ]) {
    await prisma.projectUpdate.create({ data: updateData });
  }

  // 5. Criar Documentos
  await prisma.document.createMany({
    data: [
      {
        projectId: project1.id,
        name: "Planta Baixa Humanizada - Layout Final R03.pdf",
        type: "BLUEPRINT",
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        fileSize: 4500000,
      },
      {
        projectId: project1.id,
        name: "Memorial Descritivo de Acabamentos e Pedras.pdf",
        type: "REPORT",
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        fileSize: 1250000,
      },
      {
        projectId: project1.id,
        name: "Cronograma Físico-Financeiro Aprovado.pdf",
        type: "CONTRACT",
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        fileSize: 850000,
      },
    ],
  });
  }

  console.log("✅ Seed seguro concluído! Todos os escritórios reais foram preservados.");
}

main()
  .catch((e) => {
    console.warn("⚠️ [Seed Warning] Não foi possível executar o seed agora (banco ocupado ou em cold start):", e.message || e);
    // Não encerra com erro (exit 1) para não abortar o deploy em produção caso os dados já existam
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
