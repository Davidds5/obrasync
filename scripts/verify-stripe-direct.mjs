import Stripe from 'stripe';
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

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const RENDER_WEBHOOK_URL = 'https://obrasync-bf1t.onrender.com/api/billing/webhook';

console.log('=== TESTE DE VALIDAÇÃO CRIPTOGRÁFICA STRIPE NO RENDER ===');
console.log(`Endpoint: ${RENDER_WEBHOOK_URL}`);
console.log(`Webhook Secret: ${webhookSecret ? webhookSecret.substring(0, 10) + '...' : 'NÃO CONFIGURADO'}`);

async function runLiveTests() {
  // Teste 1: Assinatura Inválida
  console.log('\n1. Testando assinatura INVÁLIDA...');
  try {
    const res = await fetch(RENDER_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': 't=123456,v1=assinatura_falsa_999'
      },
      body: JSON.stringify({ id: 'evt_test', type: 'customer.subscription.updated' })
    });
    const body = await res.text();
    console.log(`Status retornado: ${res.status} (Esperado: 400 Bad Request)`);
    console.log(`Resposta: ${body}`);
  } catch (err) {
    console.error('Erro no Teste 1:', err);
  }

  // Teste 2: Evento 'checkout.session.completed' com Assinatura Real Válida
  console.log('\n2. Testando checkout.session.completed com ASSINATURA REAL...');
  const checkoutPayload = JSON.stringify({
    id: 'evt_live_' + Date.now(),
    object: 'event',
    type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_test_live_' + Date.now(),
        customer: 'cus_live_test_123',
        subscription: 'sub_live_test_123',
        client_reference_id: 'cmtbmraa7000613vf7m2cey7t', // Tenant id da Vanuza
        metadata: { tenantId: 'cmtbmraa7000613vf7m2cey7t' }
      }
    }
  });

  const validSig1 = stripe.webhooks.generateTestHeaderString({
    payload: checkoutPayload,
    secret: webhookSecret,
  });

  try {
    const res = await fetch(RENDER_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': validSig1
      },
      body: checkoutPayload
    });
    const body = await res.text();
    console.log(`Status retornado: ${res.status} (Esperado: 200 OK)`);
    console.log(`Resposta: ${body}`);
  } catch (err) {
    console.error('Erro no Teste 2:', err);
  }

  // Teste 3: Evento 'invoice.payment_succeeded'
  console.log('\n3. Testando invoice.payment_succeeded com ASSINATURA REAL...');
  const invoicePayload = JSON.stringify({
    id: 'evt_inv_' + Date.now(),
    object: 'event',
    type: 'invoice.payment_succeeded',
    data: {
      object: {
        id: 'in_live_test_' + Date.now(),
        subscription: 'sub_live_test_123',
        customer: 'cus_live_test_123',
        status: 'paid'
      }
    }
  });

  const validSig2 = stripe.webhooks.generateTestHeaderString({
    payload: invoicePayload,
    secret: webhookSecret,
  });

  try {
    const res = await fetch(RENDER_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': validSig2
      },
      body: invoicePayload
    });
    const body = await res.text();
    console.log(`Status retornado: ${res.status} (Esperado: 200 OK)`);
    console.log(`Resposta: ${body}`);
  } catch (err) {
    console.error('Erro no Teste 3:', err);
  }

  // Teste 4: Evento 'customer.subscription.deleted'
  console.log('\n4. Testando customer.subscription.deleted com ASSINATURA REAL...');
  const cancelPayload = JSON.stringify({
    id: 'evt_del_' + Date.now(),
    object: 'event',
    type: 'customer.subscription.deleted',
    data: {
      object: {
        id: 'sub_live_test_123',
        customer: 'cus_live_test_123',
        status: 'canceled'
      }
    }
  });

  const validSig3 = stripe.webhooks.generateTestHeaderString({
    payload: cancelPayload,
    secret: webhookSecret,
  });

  try {
    const res = await fetch(RENDER_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': validSig3
      },
      body: cancelPayload
    });
    const body = await res.text();
    console.log(`Status retornado: ${res.status} (Esperado: 200 OK)`);
    console.log(`Resposta: ${body}`);
  } catch (err) {
    console.error('Erro no Teste 4:', err);
  }
}

runLiveTests();
