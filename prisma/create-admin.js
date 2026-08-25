const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2] || "david@diariodeobra.com";
  const password = process.argv[3] || "admin123";
  const name = process.argv[4] || "David Silva (Dono)";

  console.log(`\n👑 Criando / Atualizando Super Admin para: ${email}...`);

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      role: "SUPER_ADMIN",
      tenantId: null, // Super Admin não fica preso a nenhum escritório
      status: "ACTIVE",
      passwordHash,
    },
    create: {
      name,
      email,
      passwordHash,
      role: "SUPER_ADMIN",
      tenantId: null,
      status: "ACTIVE",
    },
  });

  console.log(`\n✅ SUCESSO! Super Admin pronto para uso:`);
  console.log(`-------------------------------------------`);
  console.log(`👤 Nome:    ${admin.name}`);
  console.log(`📧 E-mail:  ${admin.email}`);
  console.log(`🔑 Senha:   ${password}`);
  console.log(`🛡️ Role:    ${admin.role}`);
  console.log(`🏢 Tenant:  ${admin.tenantId || "Global (Todos os Escritórios)"}`);
  console.log(`-------------------------------------------`);
  console.log(`🚀 Agora faça login no site e acesse a rota: /admin\n`);
}

main()
  .catch((e) => {
    console.error("❌ Erro ao criar Super Admin:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
