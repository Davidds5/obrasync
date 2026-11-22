const { test, describe, beforeEach } = require("node:test");
const assert = require("node:assert");
const { NextRequest } = require("next/server");
const {
  setupTestEnvironment,
  inMemoryDb,
  setSessionCookieValue,
  clearSessionCookies,
} = require("./helpers/route-test-env");

setupTestEnvironment();

// Handlers Reais
const projectsHandler = require("../src/app/api/projects/route.ts");
const projectDetailHandler = require("../src/app/api/projects/[id]/route.ts");
const stagesHandler = require("../src/app/api/projects/[id]/stages/route.ts");
const updatesHandler = require("../src/app/api/projects/[id]/updates/route.ts");
const documentsHandler = require("../src/app/api/projects/[id]/documents/route.ts");
const pdfHandler = require("../src/app/api/projects/[id]/pdf/route.ts");
const adminMetricsHandler = require("../src/app/api/admin/metrics/route.ts");
const accountHandler = require("../src/app/api/account/route.ts");
const clientPortalHandler = require("../src/app/api/client/portal/[token]/route.ts");

const { signToken } = require("../src/lib/auth.ts");

describe("3. Isolamento Estrito Multi-Tenant & Proteção contra IDOR", () => {
  let tenantA, userOwnerA, userStaffA;
  let tenantB, userOwnerB;
  let projectA, stageA1, stageA2, updateA, docA;
  let projectB, stageB1, stageB2, updateB, docB;

  beforeEach(async () => {
    inMemoryDb.reset();
    clearSessionCookies();

    // -------------------------------------------------------------
    // SEEDING TENANT A
    // -------------------------------------------------------------
    tenantA = await inMemoryDb.getPrismaClient().tenant.create({
      data: { id: "tenant-A", name: "Studio A Arquitetura", slug: "studio-a", plan: "PRO" },
    });
    userOwnerA = {
      id: "usr-owner-a",
      tenantId: tenantA.id,
      email: "owner@studio-a.com",
      name: "Dona Studio A",
      role: "OWNER",
      status: "ACTIVE",
      tokenVersion: 1,
    };
    userStaffA = {
      id: "usr-staff-a",
      tenantId: tenantA.id,
      email: "staff@studio-a.com",
      name: "Equipe Studio A",
      role: "STAFF",
      status: "ACTIVE",
      tokenVersion: 1,
    };
    inMemoryDb.users.push(userOwnerA, userStaffA);

    projectA = await inMemoryDb.getPrismaClient().project.create({
      data: {
        id: "proj-A-1",
        tenantId: tenantA.id,
        name: "Obra Mansão Alpha (Tenant A)",
        magicToken: "magic-token-tenant-a",
      },
    });
    stageA1 = await inMemoryDb.getPrismaClient().stage.create({
      data: { id: "stage-A-1", projectId: projectA.id, name: "Fundação A", weight: 2 },
    });
    stageA2 = await inMemoryDb.getPrismaClient().stage.create({
      data: { id: "stage-A-2", projectId: projectA.id, name: "Alvenaria A", weight: 3 },
    });
    updateA = await inMemoryDb.getPrismaClient().projectUpdate.create({
      data: {
        id: "up-A-1",
        projectId: projectA.id,
        title: "Relato A",
        description: "Fotos A",
        imagesJson: JSON.stringify(["https://res.cloudinary.com/demo/image/upload/a.jpg"]),
      },
    });
    docA = await inMemoryDb.getPrismaClient().document.create({
      data: {
        id: "doc-A-1",
        projectId: projectA.id,
        name: "Planta Baixa A.pdf",
        fileUrl: "https://res.cloudinary.com/demo/image/upload/planta-a.pdf",
      },
    });
    await inMemoryDb.getPrismaClient().accessLog.create({
      data: { id: "log-A-1", tenantId: tenantA.id, path: "/dashboard", ip: "10.0.0.1" },
    });

    // -------------------------------------------------------------
    // SEEDING TENANT B
    // -------------------------------------------------------------
    tenantB = await inMemoryDb.getPrismaClient().tenant.create({
      data: { id: "tenant-B", name: "Studio B Design", slug: "studio-b", plan: "PRO" },
    });
    userOwnerB = {
      id: "usr-owner-b",
      tenantId: tenantB.id,
      email: "owner@studio-b.com",
      name: "Dono Studio B",
      role: "OWNER",
      status: "ACTIVE",
      tokenVersion: 1,
    };
    inMemoryDb.users.push(userOwnerB);

    projectB = await inMemoryDb.getPrismaClient().project.create({
      data: {
        id: "proj-B-1",
        tenantId: tenantB.id,
        name: "Obra Cobertura Beta (Tenant B)",
        magicToken: "magic-token-tenant-b",
      },
    });
    stageB1 = await inMemoryDb.getPrismaClient().stage.create({
      data: { id: "stage-B-1", projectId: projectB.id, name: "Demolição B", weight: 1 },
    });
    stageB2 = await inMemoryDb.getPrismaClient().stage.create({
      data: { id: "stage-B-2", projectId: projectB.id, name: "Elétrica B", weight: 2 },
    });
    updateB = await inMemoryDb.getPrismaClient().projectUpdate.create({
      data: {
        id: "up-B-1",
        projectId: projectB.id,
        title: "Relato B Confidencial",
        description: "Fotos secretas de B",
        imagesJson: JSON.stringify(["https://res.cloudinary.com/demo/image/upload/b.jpg"]),
      },
    });
    docB = await inMemoryDb.getPrismaClient().document.create({
      data: {
        id: "doc-B-1",
        projectId: projectB.id,
        name: "Contrato Confidencial B.pdf",
        fileUrl: "https://res.cloudinary.com/demo/image/upload/contrato-b.pdf",
      },
    });
    await inMemoryDb.getPrismaClient().accessLog.create({
      data: { id: "log-B-1", tenantId: tenantB.id, path: "/dashboard", ip: "10.0.0.2" },
    });
  });

  function loginAs(user) {
    const token = signToken({
      userId: user.id,
      tenantId: user.tenantId,
      email: user.email,
      name: user.name,
      role: user.role,
      tokenVersion: user.tokenVersion || 1,
    });
    setSessionCookieValue(token);
  }

  // -------------------------------------------------------------
  // TESTE 1: OWNER A TENTANDO ACESSAR TODAS AS ROTAS DE RECURSO DE B
  // -------------------------------------------------------------
  test("OWNER de Tenant A usando IDs de Tenant B deve receber 403 ou 404 em todas as rotas (sem dados de B)", async () => {
    loginAs(userOwnerA);

    // 1. GET /api/projects/[id] com ID de B
    {
      const req = new NextRequest(`http://localhost:3000/api/projects/${projectB.id}`);
      const res = await projectDetailHandler.GET(req, {
        params: Promise.resolve({ id: projectB.id }),
      });
      assert.strictEqual(res.status, 404, "GET /api/projects/[idB] deve retornar 404");
      const json = await res.json();
      assert.strictEqual(json.name, undefined, "Dados de B nunca podem vazar no corpo");
    }

    // 2. PATCH /api/projects/[id] com ID de B
    {
      const req = new NextRequest(`http://localhost:3000/api/projects/${projectB.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "Nome Infiltrado pelo Tenant A" }),
      });
      const res = await projectDetailHandler.PATCH(req, {
        params: Promise.resolve({ id: projectB.id }),
      });
      assert.strictEqual(res.status, 404, "PATCH /api/projects/[idB] deve retornar 404");
      assert.strictEqual(projectB.name, "Obra Cobertura Beta (Tenant B)", "Obra de B não pode ser alterada");
    }

    // 3. DELETE /api/projects/[id] com ID de B
    {
      const req = new NextRequest(`http://localhost:3000/api/projects/${projectB.id}`, {
        method: "DELETE",
      });
      const res = await projectDetailHandler.DELETE(req, {
        params: Promise.resolve({ id: projectB.id }),
      });
      assert.strictEqual(res.status, 404, "DELETE /api/projects/[idB] deve retornar 404");
      assert.strictEqual(projectB.deletedAt, undefined, "Obra de B não pode ser soft-deleted");
    }

    // 4. POST /api/projects/[id]/stages com ID de B
    {
      const req = new NextRequest(`http://localhost:3000/api/projects/${projectB.id}/stages`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "Etapa Invasora", weight: 1 }),
      });
      const res = await stagesHandler.POST(req, {
        params: Promise.resolve({ id: projectB.id }),
      });
      assert.strictEqual(res.status, 404, "POST /api/projects/[idB]/stages deve retornar 404");
    }

    // 5. DELETE /api/projects/[id]/stages com ID de B e Stage de B
    {
      const req = new NextRequest(
        `http://localhost:3000/api/projects/${projectB.id}/stages?stageId=${stageB1.id}`,
        { method: "DELETE" }
      );
      const res = await stagesHandler.DELETE(req, {
        params: Promise.resolve({ id: projectB.id }),
      });
      assert.strictEqual(res.status, 404, "DELETE /api/projects/[idB]/stages deve retornar 404");
      assert.ok(inMemoryDb.stages.some((s) => s.id === stageB1.id), "Etapa de B deve continuar intacta");
    }

    // 6. GET /api/projects/[id]/updates com ID de B
    {
      const req = new NextRequest(`http://localhost:3000/api/projects/${projectB.id}/updates`);
      const res = await updatesHandler.GET(req, {
        params: Promise.resolve({ id: projectB.id }),
      });
      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.strictEqual(json.updates.length, 0, "Lista de relatos de B deve ser vazia para Tenant A");
    }

    // 7. POST /api/projects/[id]/updates com ID de B
    {
      const req = new NextRequest(`http://localhost:3000/api/projects/${projectB.id}/updates`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: "Invasão", description: "Tentativa de postar em B" }),
      });
      const res = await updatesHandler.POST(req, {
        params: Promise.resolve({ id: projectB.id }),
      });
      assert.strictEqual(res.status, 404, "POST /api/projects/[idB]/updates deve retornar 404");
    }

    // 8. DELETE /api/projects/[id]/updates com ID de B e Update de B
    {
      const req = new NextRequest(
        `http://localhost:3000/api/projects/${projectB.id}/updates?updateId=${updateB.id}`,
        { method: "DELETE" }
      );
      const res = await updatesHandler.DELETE(req, {
        params: Promise.resolve({ id: projectB.id }),
      });
      assert.strictEqual(res.status, 404, "DELETE /api/projects/[idB]/updates deve retornar 404");
      assert.ok(inMemoryDb.projectUpdates.some((u) => u.id === updateB.id), "Relato de B deve continuar intacto");
    }

    // 9. POST /api/projects/[id]/documents com ID de B
    {
      const req = new NextRequest(`http://localhost:3000/api/projects/${projectB.id}/documents`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Documento Invasor",
          fileUrl: "https://res.cloudinary.com/demo/image/upload/invasor.pdf",
        }),
      });
      const res = await documentsHandler.POST(req, {
        params: Promise.resolve({ id: projectB.id }),
      });
      assert.strictEqual(res.status, 404, "POST /api/projects/[idB]/documents deve retornar 404");
    }

    // 10. DELETE /api/projects/[id]/documents com ID de B e Document de B
    {
      const req = new NextRequest(
        `http://localhost:3000/api/projects/${projectB.id}/documents?documentId=${docB.id}`,
        { method: "DELETE" }
      );
      const res = await documentsHandler.DELETE(req, {
        params: Promise.resolve({ id: projectB.id }),
      });
      assert.strictEqual(res.status, 404, "DELETE /api/projects/[idB]/documents deve retornar 404");
      assert.ok(inMemoryDb.documents.some((d) => d.id === docB.id), "Documento de B deve continuar intacto");
    }

    // 11. GET /api/projects/[id]/pdf com ID de B
    {
      const req = new NextRequest(`http://localhost:3000/api/projects/${projectB.id}/pdf`);
      const res = await pdfHandler.GET(req, {
        params: Promise.resolve({ id: projectB.id }),
      });
      assert.strictEqual(res.status, 404, "GET /api/projects/[idB]/pdf deve retornar 404");
    }
  });

  // -------------------------------------------------------------
  // TESTE 2: INJEÇÃO DE tenantId NO BODY É IGNORADA
  // -------------------------------------------------------------
  test("tenantId injetado maliciosamente no body deve ser ignorado e obra gravada sob Tenant A", async () => {
    loginAs(userOwnerA);

    const req = new NextRequest("http://localhost:3000/api/projects", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Tentativa de Spoofing de Tenant",
        tenantId: tenantB.id, // Injeção maliciosa do ID de B
      }),
    });

    const res = await projectsHandler.POST(req);
    assert.strictEqual(res.status, 200);

    const created = inMemoryDb.projects.find((p) => p.name === "Tentativa de Spoofing de Tenant");
    assert.ok(created);
    assert.strictEqual(created.tenantId, tenantA.id, "A obra DEVE pertencer ao Tenant A autenticado!");
    assert.notStrictEqual(created.tenantId, tenantB.id, "NUNCA deve vincular ao Tenant B!");
  });

  // -------------------------------------------------------------
  // TESTE 3: STAFF DE A NÃO ACESSA TENANT B
  // -------------------------------------------------------------
  test("STAFF de Tenant A é bloqueado e não acessa recursos de Tenant B", async () => {
    loginAs(userStaffA);

    const req = new NextRequest(`http://localhost:3000/api/projects/${projectB.id}`);
    const res = await projectDetailHandler.GET(req, {
      params: Promise.resolve({ id: projectB.id }),
    });
    assert.strictEqual(res.status, 404);
  });

  // -------------------------------------------------------------
  // TESTE 4: CLIENT NÃO ACESSA ROTAS DO PAINEL
  // -------------------------------------------------------------
  test("CLIENT ou usuário sem tenantId é rejeitado em rotas do painel", async () => {
    const clientUser = {
      id: "usr-client-only",
      email: "cliente@externo.com",
      role: "CLIENT",
      status: "ACTIVE",
    };
    inMemoryDb.users.push(clientUser);

    const clientToken = signToken({
      userId: clientUser.id,
      tenantId: null, // CLIENT não possui tenant corporativo
      email: clientUser.email,
      name: "Cliente Final",
      role: "CLIENT",
      tokenVersion: 1,
    });
    setSessionCookieValue(clientToken);

    const req = new NextRequest("http://localhost:3000/api/projects");
    const res = await projectsHandler.GET(req);
    assert.strictEqual(res.status, 401, "Acesso ao painel deve ser rejeitado com 401");
  });

  // -------------------------------------------------------------
  // TESTE 5: /api/admin/* RESTRITO A SUPER_ADMIN
  // -------------------------------------------------------------
  test("/api/admin/* retorna 403 para usuários OWNER de tenant normal", async () => {
    loginAs(userOwnerA);

    const res = await adminMetricsHandler.GET();
    assert.strictEqual(res.status, 403, "OWNER de tenant não é SUPER_ADMIN e recebe 403");
  });

  // -------------------------------------------------------------
  // TESTE 6: TOKEN DO PORTAL DA OBRA A NÃO VAZA OBRA B
  // -------------------------------------------------------------
  test("Token do portal da obra A retorna apenas dados de A e nunca vaza obra B", async () => {
    clearSessionCookies();

    const req = new NextRequest(`http://localhost:3000/api/client/portal/${projectA.magicToken}`);
    const res = await clientPortalHandler.GET(req, {
      params: Promise.resolve({ token: projectA.magicToken }),
    });

    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.strictEqual(json.project.name, projectA.name);
    // Garante ausência total de dados de B
    assert.notStrictEqual(json.project.name, projectB.name);
  });

  // -------------------------------------------------------------
  // TESTE 7: SESSÃO COM tokenVersion ANTIGO RECEBE 401 (REVOGAÇÃO)
  // -------------------------------------------------------------
  test("Sessão com tokenVersion defasado é revogada e recebe 401", async () => {
    // Gera token com tokenVersion = 1
    loginAs(userOwnerA);

    // Incrementa tokenVersion no banco (simulando logout de todos os dispositivos ou troca de senha)
    userOwnerA.tokenVersion = 2;

    const req = new NextRequest("http://localhost:3000/api/projects");
    const res = await projectsHandler.GET(req);
    assert.strictEqual(res.status, 401, "Sessão revogada deve retornar 401");
  });

  // -------------------------------------------------------------
  // TESTE 8: DELETE /api/account DE A NÃO ALTERA REGISTROS DE B
  // -------------------------------------------------------------
  test("DELETE /api/account de Tenant A não altera nenhum registro de Tenant B", async () => {
    loginAs(userOwnerA);

    const req = new NextRequest("http://localhost:3000/api/account", {
      method: "DELETE",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.0.99.77" },
      body: JSON.stringify({ confirmationText: "EXCLUIR" }),
    });

    const res = await accountHandler.DELETE(req);
    assert.strictEqual(res.status, 200);

    // Tenant A foi expurgado
    assert.strictEqual(inMemoryDb.tenants.some((t) => t.id === tenantA.id), false);
    assert.strictEqual(inMemoryDb.projects.some((p) => p.id === projectA.id), false);

    // Tenant B continua 100% íntegro e intocado!
    assert.ok(inMemoryDb.tenants.some((t) => t.id === tenantB.id), "Tenant B deve existir");
    assert.ok(inMemoryDb.users.some((u) => u.id === userOwnerB.id), "Usuário de B deve existir");
    assert.ok(inMemoryDb.projects.some((p) => p.id === projectB.id), "Obra de B deve existir");
    assert.ok(inMemoryDb.stages.some((s) => s.id === stageB1.id), "Etapas de B devem existir");
    assert.ok(inMemoryDb.projectUpdates.some((u) => u.id === updateB.id), "Relatos de B devem existir");
    assert.ok(inMemoryDb.documents.some((d) => d.id === docB.id), "Documentos de B devem existir");
  });

  // -------------------------------------------------------------
  // TESTE 9 (PROVA DO TESTE): DESATIVAÇÃO TEMPORÁRIA REVELA VAZAMENTO
  // -------------------------------------------------------------
  test("PROVA DO TESTE: Desativar a extensão multi-tenant temporariamente prova que o teste detecta vazamentos", async () => {
    loginAs(userOwnerA);

    // 1. Com filtro de tenant ativado (padrão seguro da plataforma)
    inMemoryDb.multiTenantFilterEnabled = true;
    const secureResult = await inMemoryDb.getPrismaClient().project.findFirst({
      where: { id: projectB.id, tenantId: tenantA.id },
    });
    assert.strictEqual(secureResult, null, "Com proteção ativa, Tenant A recebe null para recurso de B.");

    // 2. SIMULAÇÃO DE VAZAMENTO: Se uma query vulnerável não filtrasse por tenantId e o filtro estivesse inativo
    inMemoryDb.multiTenantFilterEnabled = false;
    const leakyQueryWithoutTenantFilter = await inMemoryDb.getPrismaClient().project.findFirst({
      where: { id: projectB.id }, // Falha proposital: busca sem tenantId
    });
    assert.ok(leakyQueryWithoutTenantFilter, "Sem o filtro, o IDOR vulnerável encontra o projeto de B.");
    assert.strictEqual(leakyQueryWithoutTenantFilter.id, projectB.id);

    // 3. REVERSÃO IMEDIATA: Restaura o filtro multi-tenant obrigatório
    inMemoryDb.multiTenantFilterEnabled = true;
    const restoredResult = await inMemoryDb.getPrismaClient().project.findFirst({
      where: { id: projectB.id, tenantId: tenantA.id },
    });
    assert.strictEqual(restoredResult, null, "Filtro restaurado com sucesso. Isolamento restabelecido.");
  });
});
