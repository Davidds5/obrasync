const { test, describe, beforeEach } = require("node:test");
const assert = require("node:assert");
const { NextRequest, NextResponse } = require("next/server");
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
const billingCheckoutHandler = require("../src/app/api/billing/checkout/route.ts");
const authMeHandler = require("../src/app/api/auth/me/route.ts");
const adminTenantsHandler = require("../src/app/api/admin/tenants/route.ts");
const clientPortalHandler = require("../src/app/api/client/portal/[token]/route.ts");

const { signToken } = require("../src/lib/auth.ts");
const { authRegisterSchema } = require("../src/lib/validations.ts");
const { validateEnv } = require("../src/lib/env.ts");

describe("12. Correção de Vulnerabilidades da Auditoria de Segurança (ObraSync)", () => {
  let tenantA, userOwnerA, userStaffA, projectA, stageA1, docA;

  beforeEach(async () => {
    inMemoryDb.reset();
    clearSessionCookies();

    tenantA = await inMemoryDb.getPrismaClient().tenant.create({
      data: { id: "tenant-A", name: "Studio A Arquitetura", slug: "studio-a", plan: "PRO", status: "ACTIVE" },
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
        magicToken: "magic-token-pin-protected",
        portalPin: "$2a$10$wT8Kz5hU6Z1wKq.L4K2Lquk.Z7p1uO2k6N4K6y8P.h2k6N4K6y8P.", // bcrypt hash de '1234'
      },
    });

    stageA1 = await inMemoryDb.getPrismaClient().stage.create({
      data: { id: "stage-A-1", projectId: projectA.id, name: "Fundação", weight: 2, status: "NOT_STARTED", completionPercent: 0 },
    });

    docA = await inMemoryDb.getPrismaClient().document.create({
      data: { id: "doc-A-1", projectId: projectA.id, name: "Planta Baixa.pdf", fileUrl: "https://res.cloudinary.com/demo/image/upload/planta.pdf" },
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
    return token;
  }

  // -------------------------------------------------------------
  // 1. VULN-02: RBAC - AÇÕES RESTRITAS PARA STAFF (DEVE RETORNAR 403)
  // -------------------------------------------------------------
  describe("VULN-02: Proteção RBAC contra Ações Indevidas de STAFF", () => {
    test("STAFF não deve conseguir excluir obra (DELETE /api/projects/[id] -> 403)", async () => {
      loginAs(userStaffA);

      const req = new NextRequest(`http://localhost:3000/api/projects/${projectA.id}`, { method: "DELETE" });
      const res = await projectDetailHandler.DELETE(req, { params: Promise.resolve({ id: projectA.id }) });

      assert.strictEqual(res.status, 403, "STAFF deve receber 403 Forbidden ao tentar excluir obra");
      const json = await res.json();
      assert.ok(json.error.includes("proprietário"), "Mensagem deve indicar que apenas o proprietário pode excluir");

      // Confirma que a obra NÃO foi excluída no banco
      const proj = inMemoryDb.projects.find((p) => p.id === projectA.id);
      assert.strictEqual(proj.deletedAt, undefined, "Obra não deve ter deletedAt preenchido");
    });

    test("STAFF não deve conseguir cadastrar nova obra (POST /api/projects -> 403)", async () => {
      loginAs(userStaffA);

      const req = new NextRequest("http://localhost:3000/api/projects", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "Obra Não Autorizada" }),
      });
      const res = await projectsHandler.POST(req);

      assert.strictEqual(res.status, 403, "STAFF deve receber 403 ao tentar criar obra");
    });

    test("STAFF não deve conseguir alterar configurações gerais da obra (PATCH /api/projects/[id] -> 403)", async () => {
      loginAs(userStaffA);

      const req = new NextRequest(`http://localhost:3000/api/projects/${projectA.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "Nome Modificado por Staff" }),
      });
      const res = await projectDetailHandler.PATCH(req, { params: Promise.resolve({ id: projectA.id }) });

      assert.strictEqual(res.status, 403, "STAFF deve receber 403 ao tentar editar obra");
    });

    test("STAFF não deve conseguir excluir etapas (DELETE /api/projects/[id]/stages -> 403)", async () => {
      loginAs(userStaffA);

      const req = new NextRequest(`http://localhost:3000/api/projects/${projectA.id}/stages?stageId=${stageA1.id}`, {
        method: "DELETE",
      });
      const res = await stagesHandler.DELETE(req, { params: Promise.resolve({ id: projectA.id }) });

      assert.strictEqual(res.status, 403, "STAFF deve receber 403 ao tentar excluir etapa");
    });

    test("STAFF não deve conseguir excluir documentos (DELETE /api/projects/[id]/documents -> 403)", async () => {
      loginAs(userStaffA);

      const req = new NextRequest(`http://localhost:3000/api/projects/${projectA.id}/documents?documentId=${docA.id}`, {
        method: "DELETE",
      });
      const res = await documentsHandler.DELETE(req, { params: Promise.resolve({ id: projectA.id }) });

      assert.strictEqual(res.status, 403, "STAFF deve receber 403 ao tentar excluir documento");
    });

    test("STAFF não deve conseguir iniciar checkout de faturamento (POST /api/billing/checkout -> 403)", async () => {
      loginAs(userStaffA);

      const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan: "PRO" }),
      });
      const res = await billingCheckoutHandler.POST(req);

      assert.strictEqual(res.status, 403, "STAFF deve receber 403 ao tentar gerenciar planos/checkout");
    });

    test("STAFF DEVE conseguir atualizar status de etapa (PATCH /api/projects/[id]/stages -> 200)", async () => {
      loginAs(userStaffA);

      const req = new NextRequest(`http://localhost:3000/api/projects/${projectA.id}/stages`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ stageId: stageA1.id, status: "IN_PROGRESS" }),
      });
      const res = await stagesHandler.PATCH(req, { params: Promise.resolve({ id: projectA.id }) });

      assert.strictEqual(res.status, 200, "STAFF tem permissão de trabalho para atualizar status");
      const json = await res.json();
      assert.strictEqual(json.stage.status, "IN_PROGRESS");
    });

    test("STAFF DEVE conseguir publicar relatos no diário (POST /api/projects/[id]/updates -> 200)", async () => {
      loginAs(userStaffA);

      const req = new NextRequest(`http://localhost:3000/api/projects/${projectA.id}/updates`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: "Relato de Inspeção por Staff", description: "Vistoria concluída" }),
      });
      const res = await updatesHandler.POST(req, { params: Promise.resolve({ id: projectA.id }) });

      assert.strictEqual(res.status, 200, "STAFF tem permissão para publicar relatos");
    });
  });

  // -------------------------------------------------------------
  // 2. VULN-03: LOGOUT DEVE SEMPRE REVOGAR O TOKEN NO SERVIDOR
  // -------------------------------------------------------------
  describe("VULN-03: Revogação Compulsória de Sessão no Logout", () => {
    test("Logout comum (DELETE /api/auth/me) deve revogar tokenVersion no banco e invalidar token antigo", async () => {
      const token = loginAs(userOwnerA);
      assert.strictEqual(userOwnerA.tokenVersion, 1);

      // 1. Executa Logout padrão (sem ?revokeAll=true)
      const logoutReq = new NextRequest("http://localhost:3000/api/auth/me", { method: "DELETE" });
      const logoutRes = await authMeHandler.DELETE(logoutReq);
      assert.strictEqual(logoutRes.status, 200);

      // Confirma que o tokenVersion foi incrementado no banco
      const userInDb = inMemoryDb.users.find((u) => u.id === userOwnerA.id);
      assert.strictEqual(userInDb.tokenVersion, 2, "tokenVersion deve ser incrementado mesmo no logout comum");

      // 2. Tenta reutilizar o token antigo em rota autenticada
      setSessionCookieValue(token); // Re-injeta o token antigo como se fosse um atacante que o copiou
      const reqWithOldToken = new NextRequest("http://localhost:3000/api/auth/me");
      const resOld = await authMeHandler.GET(reqWithOldToken);
      assert.strictEqual(resOld.status, 401, "Token antigo deve ser rejeitado com 401 após logout");
    });
  });

  // -------------------------------------------------------------
  // 3. VULN-04: SANITIZAÇÃO DE ERROS EM RESPOSTAS 500
  // -------------------------------------------------------------
  describe("VULN-04: Sanitização de Erros em Respostas 500 (Zero Leaks)", () => {
    test("/api/admin/tenants não deve vazar details em modo produção", async () => {
      const origEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = "production";

      // Mock requireSuperAdmin para passar autenticação
      const authModule = require("../src/lib/auth.ts");
      const origRequireSuperAdmin = authModule.requireSuperAdmin;
      authModule.requireSuperAdmin = async () => ({ userId: "admin", role: "SUPER_ADMIN" });

      // Força erro no Prisma
      const origCount = inMemoryDb.getPrismaClient().tenant.count;
      inMemoryDb.getPrismaClient().tenant.count = async () => {
        throw new Error("P2002: Unique constraint failed on fields (`secret_internal_col`)");
      };

      try {
        const req = new NextRequest("http://localhost:3000/api/admin/tenants");
        const res = await adminTenantsHandler.GET(req);
        assert.strictEqual(res.status, 500);
        const json = await res.json();

        assert.strictEqual(json.details, undefined, "Não deve conter a propriedade details em produção");
        assert.ok(!JSON.stringify(json).includes("P2002"), "Não deve conter mensagem de erro interna do Prisma");
      } finally {
        process.env.NODE_ENV = origEnv;
        authModule.requireSuperAdmin = origRequireSuperAdmin;
        inMemoryDb.getPrismaClient().tenant.count = origCount;
      }
    });
  });

  // -------------------------------------------------------------
  // 4. VULN-05: EXIGÊNCIA DE UPSTASH REDIS EM PRODUÇÃO
  // -------------------------------------------------------------
  describe("VULN-05: Validação de Variáveis de Ambiente do Redis em Produção", () => {
    test("validateEnv deve falhar em produção se UPSTASH_REDIS_REST_URL ou TOKEN estiverem ausentes", () => {
      const origEnv = process.env.NODE_ENV;
      const origPhase = process.env.NEXT_PHASE;
      const origLifecycle = process.env.npm_lifecycle_event;
      const origUrl = process.env.UPSTASH_REDIS_REST_URL;
      const origToken = process.env.UPSTASH_REDIS_REST_TOKEN;

      process.env.NODE_ENV = "production";
      delete process.env.NEXT_PHASE;
      delete process.env.npm_lifecycle_event;
      delete process.env.UPSTASH_REDIS_REST_URL;
      delete process.env.UPSTASH_REDIS_REST_TOKEN;

      try {
        assert.throws(
          () => validateEnv(),
          /UPSTASH_REDIS_REST_URL/,
          "Deve lançar erro fatal mencionando UPSTASH_REDIS_REST_URL em produção"
        );
      } finally {
        process.env.NODE_ENV = origEnv;
        if (origPhase) process.env.NEXT_PHASE = origPhase;
        if (origLifecycle) process.env.npm_lifecycle_event = origLifecycle;
        if (origUrl) process.env.UPSTASH_REDIS_REST_URL = origUrl;
        if (origToken) process.env.UPSTASH_REDIS_REST_TOKEN = origToken;
      }
    });
  });

  // -------------------------------------------------------------
  // 5. VULN-08: POLÍTICA DE SENHAS MÍNIMA DE 10 CARACTERES
  // -------------------------------------------------------------
  describe("VULN-08: Validação de Senha Forte no Cadastro (Mínimo 10 Caracteres)", () => {
    test("Deve rejeitar senha com 6 ou 9 caracteres", () => {
      const res6 = authRegisterSchema.safeParse({
        action: "register",
        officeName: "Office",
        name: "User",
        email: "test@office.com",
        password: "123456", // 6 chars
        acceptTerms: true,
      });
      assert.strictEqual(res6.success, false, "Senha de 6 caracteres deve ser rejeitada");

      const res9 = authRegisterSchema.safeParse({
        action: "register",
        officeName: "Office",
        name: "User",
        email: "test@office.com",
        password: "123456789", // 9 chars
        acceptTerms: true,
      });
      assert.strictEqual(res9.success, false, "Senha de 9 caracteres deve ser rejeitada");
    });

    test("Deve aceitar senha com 10 ou mais caracteres", () => {
      const res10 = authRegisterSchema.safeParse({
        action: "register",
        officeName: "Office",
        name: "User",
        email: "test@office.com",
        password: "1234567890", // 10 chars
        acceptTerms: true,
      });
      assert.strictEqual(res10.success, true, "Senha de 10 caracteres deve ser aceita");
    });
  });

  // -------------------------------------------------------------
  // 6. VULN-01: PROTEÇÃO DE PIN COM IP CONFIÁVEL E TETO GLOBAL
  // -------------------------------------------------------------
  describe("VULN-01: Rate Limit de PIN e IP Confiável Vercel", () => {
    test("getTrustedClientIp prioriza x-real-ip e x-vercel-forwarded-for em vez de x-forwarded-for forjado", () => {
      const { getTrustedClientIp } = require("../src/lib/rate-limit.ts");

      // 1. Quando x-real-ip (injetado pela borda Vercel) está presente e x-forwarded-for forjado é enviado
      const reqWithSpoofedHeaders = new NextRequest("http://localhost:3000/api/client/portal/demo", {
        headers: {
          "x-forwarded-for": "198.51.100.99", // Spoofing enviado pelo cliente
          "x-real-ip": "203.0.113.10",       // IP real verificado pela borda Vercel
        },
      });
      assert.strictEqual(getTrustedClientIp(reqWithSpoofedHeaders), "203.0.113.10");

      // 2. Quando apenas x-vercel-forwarded-for está presente
      const reqWithVercelForwarded = new NextRequest("http://localhost:3000/api/client/portal/demo", {
        headers: {
          "x-forwarded-for": "198.51.100.99",
          "x-vercel-forwarded-for": "203.0.113.25",
        },
      });
      assert.strictEqual(getTrustedClientIp(reqWithVercelForwarded), "203.0.113.25");

      // 3. Quando x-real-ip não está presente (ex: dev local), faz fallback para o primeiro IP de x-forwarded-for
      const reqFallback = new NextRequest("http://localhost:3000/api/client/portal/demo", {
        headers: {
          "x-forwarded-for": "192.0.2.1, 10.0.0.1",
        },
      });
      assert.strictEqual(getTrustedClientIp(reqFallback), "192.0.2.1");
    });

    test("Teto global por token: 15 tentativas erradas com IPs diferentes bloqueia com 429 na 16ª tentativa", async () => {
      clearSessionCookies();

      // Dispara 15 tentativas de PIN incorreto forjando headers diferentes de IP a cada requisição
      for (let i = 1; i <= 15; i++) {
        const req = new NextRequest(`http://localhost:3000/api/client/portal/${projectA.magicToken}?pin=9999`, {
          headers: {
            "x-forwarded-for": `198.51.100.${i}`,
            "x-real-ip": `198.51.100.${i}`,
          },
        });
        const res = await clientPortalHandler.GET(req, {
          params: Promise.resolve({ token: projectA.magicToken }),
        });
        // As 15 primeiras tentativas devem ser rejeitadas como 401 (PIN incorreto), pois cada IP só fez 1 requisição
        assert.strictEqual(res.status, 401, `Tentativa ${i} deve ser 401 PIN incorreto`);
      }

      // 16ª tentativa: mesmo vindo de um IP totalmente novo e nunca visto antes (198.51.100.99),
      // o teto global por token da obra foi estourado (15 tentativas em 10 min) e deve retornar 429!
      const req16 = new NextRequest(`http://localhost:3000/api/client/portal/${projectA.magicToken}?pin=9999`, {
        headers: {
          "x-forwarded-for": "198.51.100.99",
          "x-real-ip": "198.51.100.99",
        },
      });
      const res16 = await clientPortalHandler.GET(req16, {
        params: Promise.resolve({ token: projectA.magicToken }),
      });
      assert.strictEqual(res16.status, 429, "16ª tentativa deve retornar 429 devido ao teto global por obra");
      const json16 = await res16.json();
      assert.ok(json16.error.includes("bloqueado"), "Mensagem deve indicar bloqueio temporário da obra");
    });
  });
});
