import Stripe from 'stripe';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';

// Ler .env localmente
if (fs.existsSync('.env')) {
  const envContent = fs.readFileSync('.env', 'utf-8');
  envContent.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || '';
      value = value.trim().replace(/^["'](.*)["']$/, '$1');
      process.env[key] = value;
    }
  });
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-06-20',
});

const prisma = new PrismaClient();
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const RENDER_WEBHOOK_URL = 'https://obrasync-bf1t.onrender.com/api/billing/webhook';

console.log('--- TESTE DE WEBHOOK STRIPE COM ASSINATURA REAL ---');
console.log(`Endpoint: ${RENDER_WEBHOOK_URL}`);
console.log(`Webhook Secret: ${webhookSecret ? webhookSecret.substring(0, 10) + '...' : 'NÃO DEFINIDO'}`);

async function runTests() {
  try {
    // 1. Encontrar ou criar um Tenant no banco Neon (com retry para cold start)
    let tenant = null;
    for (let i = 0; i < 5; i++) {
      try {
        tenant = await prisma.tenant.findFirst();
        if (tenant) break;
      } catch (err) {
        console.log(`Aguardando banco Neon acordar (tentativa ${i + 1}/5)...`);
        await new Promise(r => setTimeout(r, 2000));
      }
    }
    if (!tenant) {
      console.error('Nenhum escritório/tenant encontrado no banco Neon após tentativas.');
      return;
    }

    console.log(`\nTenant de teste encontrado: ${tenant.name} (${tenant.slug}) | ID: ${tenant.id}`);
    console.log(`Plano atual no Neon: ${tenant.plan} | Status: ${tenant.status}`);

    const testCustomerId = 'cus_test_' + Date.now();
    const testSubscriptionId = 'sub_test_' + Date.now();

    // Resetar tenant para plano FREE e status TRIAL para teste
    await prisma.tenant.update({
      where: { id: tenant.id },
      data: {
        stripeCustomerId: testCustomerId,
        stripeSubscriptionId: testSubscriptionId,
        plan: 'FREE',
        status: 'TRIAL'
      }
    });
    console.log(`Tenant preparado -> Plano: FREE | Status: TRIAL | SubID: ${testSubscriptionId}`);

    // 2. Teste A: Requisição SEM assinatura ou com assinatura inválida (deve falhar com 400)
    console.log('\n[Teste 1] Testando assinatura inválida contra o Render...');
    const invalidRes = await fetch(RENDER_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': 't=123456,v1=assinatura_invalida_123'
      },
      body: JSON.stringify({ id: 'evt_test', type: 'customer.subscription.updated' })
    });
    console.log(`Status retornado (Esperado: 400): ${invalidRes.status}`);

    // 3. Teste B: Evento 'checkout.session.completed' com assinatura criptográfica válida
    console.log('\n[Teste 2] Disparando checkout.session.completed com assinatura real...');
    const checkoutPayload = JSON.stringify({
      id: 'evt_checkout_' + Date.now(),
      object: 'event',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_test_' + Date.now(),
          customer: testCustomerId,
          subscription: testSubscriptionId,
          client_reference_id: tenant.id,
          metadata: { tenantId: tenant.id }
        }
      }
    });

    const validSignature1 = stripe.webhooks.generateTestHeaderString({
      payload: checkoutPayload,
      secret: webhookSecret,
    });

    const checkoutRes = await fetch(RENDER_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': validSignature1
      },
      body: checkoutPayload
    });

    console.log(`Status do Checkout Session: ${checkoutRes.status}`);
    const checkoutBody = await checkoutRes.text();
    console.log(`Resposta do Render: ${checkoutBody}`);

    // Verificar se no Neon virou PRO e ACTIVE
    let tenantAfterCheckout = await prisma.tenant.findUnique({ where: { id: tenant.id } });
    console.log(`Tenant pós-checkout no Neon -> Plano: ${tenantAfterCheckout?.plan} | Status: ${tenantAfterCheckout?.status}`);

    // 4. Teste C: Evento 'customer.subscription.deleted' (Cancelamento)
    console.log('\n[Teste 3] Disparando customer.subscription.deleted com assinatura real...');
    const cancelPayload = JSON.stringify({
      id: 'evt_cancel_' + Date.now(),
      object: 'event',
      type: 'customer.subscription.deleted',
      data: {
        object: {
          id: testSubscriptionId,
          customer: testCustomerId,
          status: 'canceled'
        }
      }
    });

    const validSignature2 = stripe.webhooks.generateTestHeaderString({
      payload: cancelPayload,
      secret: webhookSecret,
    });

    const cancelRes = await fetch(RENDER_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': validSignature2
      },
      body: cancelPayload
    });

    console.log(`Status do Cancelamento: ${cancelRes.status}`);
    const cancelBody = await cancelRes.text();
    console.log(`Resposta do Render: ${cancelBody}`);

    // 5. Verificar estado final no banco de dados Neon
    const finalTenant = await prisma.tenant.findUnique({
      where: { id: tenant.id }
    });
    console.log(`\nEstado final do tenant no Neon -> Plano: ${finalTenant?.plan} | Status: ${finalTenant?.status}`);

  } catch (err) {
    console.error('Erro na execução do teste:', err);
  } finally {
    await prisma.$disconnect();
  }
}

runTests();
