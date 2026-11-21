const { test, describe } = require("node:test");
const assert = require("node:assert");

// Simulação de banco de dados e manipulador de eventos de billing
describe("9. Processamento de Webhooks Stripe & Gestão de Inadimplência", () => {
  function processStripeEvent(event, mockDb) {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const tenantId = session.client_reference_id || session.metadata?.tenantId;
        if (tenantId && mockDb.tenants[tenantId]) {
          mockDb.tenants[tenantId].plan = "PRO";
          mockDb.tenants[tenantId].status = "ACTIVE";
          mockDb.tenants[tenantId].pastDueSince = null;
          mockDb.tenants[tenantId].stripeCustomerId = session.customer;
          mockDb.tenants[tenantId].stripeSubscriptionId = session.subscription;
          return { processed: true, action: "UPGRADED_TO_PRO" };
        }
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object;
        const subId = invoice.subscription;
        for (const tId in mockDb.tenants) {
          if (mockDb.tenants[tId].stripeSubscriptionId === subId) {
            mockDb.tenants[tId].plan = "PRO";
            mockDb.tenants[tId].status = "ACTIVE";
            mockDb.tenants[tId].pastDueSince = null;
            return { processed: true, action: "RENEWED_ACTIVE" };
          }
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object;
        const subId = invoice.subscription;
        for (const tId in mockDb.tenants) {
          if (mockDb.tenants[tId].stripeSubscriptionId === subId) {
            mockDb.tenants[tId].status = "PAST_DUE";
            mockDb.tenants[tId].pastDueSince = new Date();
            return { processed: true, action: "MARKED_PAST_DUE" };
          }
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        for (const tId in mockDb.tenants) {
          if (mockDb.tenants[tId].stripeSubscriptionId === subscription.id) {
            mockDb.tenants[tId].status = "EXPIRED";
            return { processed: true, action: "MARKED_EXPIRED" };
          }
        }
        break;
      }
    }
    return { processed: false };
  }

  test("Deve registrar PAST_DUE e gravar pastDueSince em invoice.payment_failed", () => {
    const mockDb = {
      tenants: {
        "tnt-1": {
          id: "tnt-1",
          plan: "PRO",
          status: "ACTIVE",
          pastDueSince: null,
          stripeSubscriptionId: "sub_12345",
        },
      },
    };

    const failedEvent = {
      type: "invoice.payment_failed",
      data: {
        object: {
          subscription: "sub_12345",
        },
      },
    };

    const res = processStripeEvent(failedEvent, mockDb);
    assert.strictEqual(res.action, "MARKED_PAST_DUE");
    assert.strictEqual(mockDb.tenants["tnt-1"].status, "PAST_DUE");
    assert.ok(mockDb.tenants["tnt-1"].pastDueSince instanceof Date);
  });

  test("Deve restaurar status ACTIVE e limpar pastDueSince em invoice.payment_succeeded", () => {
    const mockDb = {
      tenants: {
        "tnt-1": {
          id: "tnt-1",
          plan: "PRO",
          status: "PAST_DUE",
          pastDueSince: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // atrasado há 3 dias
          stripeSubscriptionId: "sub_12345",
        },
      },
    };

    const successEvent = {
      type: "invoice.payment_succeeded",
      data: {
        object: {
          subscription: "sub_12345",
        },
      },
    };

    const res = processStripeEvent(successEvent, mockDb);
    assert.strictEqual(res.action, "RENEWED_ACTIVE");
    assert.strictEqual(mockDb.tenants["tnt-1"].status, "ACTIVE");
    assert.strictEqual(mockDb.tenants["tnt-1"].pastDueSince, null);
  });

  test("Deve ativar PRO e registrar IDs de cliente e assinatura em checkout.session.completed", () => {
    const mockDb = {
      tenants: {
        "tnt-2": {
          id: "tnt-2",
          plan: "FREE",
          status: "TRIAL",
          pastDueSince: null,
          stripeCustomerId: null,
          stripeSubscriptionId: null,
        },
      },
    };

    const checkoutEvent = {
      type: "checkout.session.completed",
      data: {
        object: {
          client_reference_id: "tnt-2",
          customer: "cus_999",
          subscription: "sub_999",
        },
      },
    };

    const res = processStripeEvent(checkoutEvent, mockDb);
    assert.strictEqual(res.action, "UPGRADED_TO_PRO");
    assert.strictEqual(mockDb.tenants["tnt-2"].plan, "PRO");
    assert.strictEqual(mockDb.tenants["tnt-2"].status, "ACTIVE");
    assert.strictEqual(mockDb.tenants["tnt-2"].stripeCustomerId, "cus_999");
    assert.strictEqual(mockDb.tenants["tnt-2"].stripeSubscriptionId, "sub_999");
  });
});
