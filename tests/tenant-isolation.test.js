const { test, describe } = require("node:test");
const assert = require("node:assert");
const { AsyncLocalStorage } = require("async_hooks");

describe("5. Multi-Tenancy & Isolamento Estrito de Dados", () => {
  const tenantStorage = new AsyncLocalStorage();

  function runWithTenant(tenantId, fn) {
    return tenantStorage.run({ tenantId }, fn);
  }

  function getActiveTenantId() {
    const store = tenantStorage.getStore();
    return store?.tenantId || null;
  }

  // Simulação de repositório filtrado por tenant (análogo à extensão Prisma de ObraSync)
  class MockTenantRepository {
    constructor() {
      this.projects = [];
    }

    insert(project) {
      const activeTenant = getActiveTenantId();
      if (!activeTenant) {
        throw new Error("[SECURITY ERROR] Tentativa de criação sem Tenant Ativo.");
      }
      const record = { ...project, tenantId: activeTenant };
      this.projects.push(record);
      return record;
    }

    findAll() {
      const activeTenant = getActiveTenantId();
      if (!activeTenant) {
        throw new Error("[SECURITY ERROR] Consulta multi-tenant requer Tenant Ativo.");
      }
      return this.projects.filter((p) => p.tenantId === activeTenant);
    }

    findById(id) {
      const activeTenant = getActiveTenantId();
      return this.projects.find((p) => p.id === id && p.tenantId === activeTenant) || null;
    }
  }

  test("Deve manter contexto isolado durante chamadas concorrentes com runWithTenant", async () => {
    const results = await Promise.all([
      runWithTenant("tenant-arquitetura-a", async () => {
        await new Promise((r) => setTimeout(r, 10));
        return getActiveTenantId();
      }),
      runWithTenant("tenant-arquitetura-b", async () => {
        await new Promise((r) => setTimeout(r, 5));
        return getActiveTenantId();
      }),
    ]);

    assert.strictEqual(results[0], "tenant-arquitetura-a");
    assert.strictEqual(results[1], "tenant-arquitetura-b");
  });

  test("Tenant A nunca deve conseguir visualizar ou acessar obras criadas pelo Tenant B", () => {
    const repo = new MockTenantRepository();

    // Tenant A cadastra obra
    runWithTenant("tenant-A", () => {
      repo.insert({ id: "proj-1", name: "Reforma Loft Jardins" });
    });

    // Tenant B cadastra obra
    runWithTenant("tenant-B", () => {
      repo.insert({ id: "proj-2", name: "Residência Alphaville" });
    });

    // Consulta do Tenant A
    runWithTenant("tenant-A", () => {
      const listA = repo.findAll();
      assert.strictEqual(listA.length, 1);
      assert.strictEqual(listA[0].name, "Reforma Loft Jardins");

      // Tentativa de acesso direto ao ID da obra do Tenant B
      const leakAttempt = repo.findById("proj-2");
      assert.strictEqual(leakAttempt, null, "Vazamento detectado: Tenant A conseguiu ver obra do Tenant B!");
    });

    // Consulta do Tenant B
    runWithTenant("tenant-B", () => {
      const listB = repo.findAll();
      assert.strictEqual(listB.length, 1);
      assert.strictEqual(listB[0].name, "Residência Alphaville");

      // Tentativa de acesso direto ao ID da obra do Tenant A
      const leakAttempt = repo.findById("proj-1");
      assert.strictEqual(leakAttempt, null, "Vazamento detectado: Tenant B conseguiu ver obra do Tenant A!");
    });
  });

  test("Operações sem tenant ativo no contexto devem ser rejeitadas", () => {
    const repo = new MockTenantRepository();

    assert.throws(
      () => repo.insert({ id: "proj-sem-tenant", name: "Obra Insegura" }),
      /\[SECURITY ERROR\] Tentativa de criação sem Tenant Ativo/
    );

    assert.throws(
      () => repo.findAll(),
      /\[SECURITY ERROR\] Consulta multi-tenant requer Tenant Ativo/
    );
  });
});

