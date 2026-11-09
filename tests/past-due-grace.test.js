const { test, describe } = require("node:test");
const assert = require("node:assert");

describe("4. Regra de Negócio: PAST_DUE com Período de Graça de 7 Dias", () => {
  const GRACE_PERIOD_MS = 7 * 24 * 60 * 60 * 1000;

  function evaluateTenantStatus(tenant, now = new Date()) {
    if (tenant.status === "BLOCKED") {
      return { status: "BLOCKED", accessAllowed: false, inGracePeriod: false };
    }

    if (tenant.status === "ACTIVE" || tenant.status === "TRIAL") {
      return { status: tenant.status, accessAllowed: true, inGracePeriod: false };
    }

    if (tenant.status === "PAST_DUE") {
      const pastDueSince = tenant.pastDueSince ? new Date(tenant.pastDueSince) : now;
      const isWithinGrace = now.getTime() - pastDueSince.getTime() < GRACE_PERIOD_MS;

      if (isWithinGrace) {
        return {
          status: "PAST_DUE",
          accessAllowed: true,
          inGracePeriod: true,
          daysRemaining: Math.ceil((GRACE_PERIOD_MS - (now.getTime() - pastDueSince.getTime())) / (24 * 60 * 60 * 1000)),
        };
      } else {
        return {
          status: "EXPIRED",
          accessAllowed: false,
          inGracePeriod: false,
          daysRemaining: 0,
        };
      }
    }

    return { status: "EXPIRED", accessAllowed: false, inGracePeriod: false };
  }

  test("Tenant ACTIVE deve ter acesso total liberado sem graça", () => {
    const tenant = { status: "ACTIVE", pastDueSince: null };
    const result = evaluateTenantStatus(tenant);
    assert.strictEqual(result.accessAllowed, true);
    assert.strictEqual(result.status, "ACTIVE");
    assert.strictEqual(result.inGracePeriod, false);
  });

  test("Tenant PAST_DUE há 2 dias (< 7 dias) deve manter acesso com período de graça ativo", () => {
    const now = new Date("2026-11-09T10:00:00Z");
    const twoDaysAgo = new Date("2026-11-07T10:00:00Z");
    const tenant = { status: "PAST_DUE", pastDueSince: twoDaysAgo };

    const result = evaluateTenantStatus(tenant, now);
    assert.strictEqual(result.accessAllowed, true);
    assert.strictEqual(result.status, "PAST_DUE");
    assert.strictEqual(result.inGracePeriod, true);
    assert.strictEqual(result.daysRemaining, 5);
  });

  test("Tenant PAST_DUE há exatamente 6 dias e 23h deve permanecer com acesso liberado", () => {
    const now = new Date("2026-11-09T10:00:00Z");
    const almostSevenDays = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000 - 3600 * 1000));
    const tenant = { status: "PAST_DUE", pastDueSince: almostSevenDays };

    const result = evaluateTenantStatus(tenant, now);
    assert.strictEqual(result.accessAllowed, true);
    assert.strictEqual(result.inGracePeriod, true);
  });

  test("Tenant PAST_DUE há 8 dias (> 7 dias) deve ser promovido para EXPIRED e ter acesso bloqueado", () => {
    const now = new Date("2026-11-09T10:00:00Z");
    const eightDaysAgo = new Date("2026-11-01T10:00:00Z");
    const tenant = { status: "PAST_DUE", pastDueSince: eightDaysAgo };

    const result = evaluateTenantStatus(tenant, now);
    assert.strictEqual(result.accessAllowed, false);
    assert.strictEqual(result.status, "EXPIRED");
    assert.strictEqual(result.inGracePeriod, false);
  });

  test("Tenant BLOCKED deve ter acesso bloqueado imediatamente, independente de datas", () => {
    const tenant = { status: "BLOCKED", pastDueSince: null };
    const result = evaluateTenantStatus(tenant);
    assert.strictEqual(result.accessAllowed, false);
    assert.strictEqual(result.status, "BLOCKED");
  });
});

