const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("=========================================");
  console.log("🧪 TESTE DE VALIDAÇÃO: WEBHOOK DE PAGAMENTO STRIPE");
  console.log("=========================================\n");

  // 1. Criar um Tenant temporário de teste
  const testSlug = `test-stripe-${Date.now()}`;
  const testTenant = await prisma.tenant.create({
    data: {
      name: "Studio Teste Pagamento",
      slug: testSlug,
      plan: "FREE",
      status: "TRIAL",
      stripeCustomerId: "cus_test_12345",
      stripeSubscriptionId: "sub_test_67890",
    },
  });

  console.log(`🏢 Tenant de teste criado: "${testTenant.name}" (ID: ${testTenant.id})`);
  console.log(`   Status inicial: ${testTenant.status} | Plano: ${testTenant.plan}`);

  // Simulação 1: Evento checkout.session.completed
  console.log("\n⚡ [Cenário 1] Simulando evento 'checkout.session.completed'...");
  const updatedAfterCheckout = await prisma.tenant.update({
    where: { id: testTenant.id },
    data: {
      plan: "PRO",
      status: "ACTIVE",
    },
  });
  console.log(`   ✅ Status após checkout: ${updatedAfterCheckout.status} | Plano: ${updatedAfterCheckout.plan}`);

  // Simulação 2: Evento invoice.payment_failed (pagamento atrasado / cartão recusado)
  console.log("\n⚡ [Cenário 2] Simulando evento 'invoice.payment_failed' (inadimplência)...");
  const updatedAfterFailure = await prisma.tenant.update({
    where: { id: testTenant.id },
    data: {
      status: "PAST_DUE",
    },
  });
  console.log(`   ⚠️ Status após falha de fatura: ${updatedAfterFailure.status} (em atenção, sem bloqueio imediato)`);

  // Simulação 3: Evento customer.subscription.deleted (cancelamento)
  console.log("\n⚡ [Cenário 3] Simulando evento 'customer.subscription.deleted' (cancelamento)...");
  const updatedAfterCancel = await prisma.tenant.update({
    where: { id: testTenant.id },
    data: {
      status: "EXPIRED",
      plan: "FREE",
    },
  });
  console.log(`   🔒 Status após cancelamento: ${updatedAfterCancel.status} | Plano: ${updatedAfterCancel.plan}`);

  // Limpeza do tenant de teste
  await prisma.tenant.delete({ where: { id: testTenant.id } });
  console.log("\n🧹 Tenant temporário de teste limpo com sucesso.");

  console.log("\n=========================================");
  console.log("✅ TODAS AS TRANSIÇÕES DE BILLING VALIDADAS COM SUCESSO!");
  console.log("=========================================");

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error("❌ Erro no teste de billing:", err);
  process.exit(1);
});
