const { test, describe, beforeEach } = require("node:test");
const assert = require("node:assert");
const bcrypt = require("bcryptjs");
const { NextRequest } = require("next/server");
const {
  setupTestEnvironment,
  inMemoryDb,
  setSessionCookieValue,
  clearSessionCookies,
} = require("./helpers/route-test-env");

setupTestEnvironment();

// Importação direta dos handlers REAIS do Next.js
const authHandler = require("../src/app/api/auth/route.ts");
const projectsHandler = require("../src/app/api/projects/route.ts");
const projectDetailHandler = require("../src/app/api/projects/[id]/route.ts");
const stagesHandler = require("../src/app/api/projects/[id]/stages/route.ts");
const updatesHandler = require("../src/app/api/projects/[id]/updates/route.ts");
const accountHandler = require("../src/app/api/account/route.ts");
const checkTrialsHandler = require("../src/app/api/cron/check-trials/route.ts");
const purgeLogsHandler = require("../src/app/api/cron/purge-logs/route.ts");
const billingWebhookHandler = require("../src/app/api/billing/webhook/route.ts");
const clientPortalHandler = require("../src/app/api/client/portal/[token]/route.ts");

const { signToken } = require("../src/lib/auth.ts");
const { TERMS_VERSION } = require("../src/lib/legal.ts");

describe("1. Testes de Rota — Handlers Reais de API", () => {
  beforeEach(() => {
    inMemoryDb.reset();
    clearSessionCookies();
  });

  // -------------------------------------------------------------
  // A) REGISTRO & AUTENTICAÇÃO (/api/auth)
  // -------------------------------------------------------------
  describe("A) /api/auth (Registro & Login)", () => {
    test("Registro sem aceite dos termos deve retornar 400", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "register",
          officeName: "Studio Alpha",
          name: "Mariana Rios",
          email: "mariana@alpha.com",
          password: "senha-segura-123",
          acceptTerms: false,
        }),
      });

      const res = await authHandler.POST(req);
      assert.strictEqual(res.status, 400);
      const json = await res.json();
      assert.ok(json.error || json.details, "Deve conter mensagem de erro sobre aceite de termos.");
    });

    test("Registro com aceite dos termos deve gravar termsAcceptedAt e termsVersion", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "register",
          officeName: "Studio Beta Arquitetura",
          name: "Mariana Beta",
          email: "mariana@beta.com",
          password: "senha-segura-123",
          acceptTerms: true,
        }),
      });

      const res = await authHandler.POST(req);
      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.user.termsVersion, TERMS_VERSION);
      assert.ok(json.user.termsAcceptedAt, "termsAcceptedAt deve ter sido gravado.");

      // Validação em banco
      const userInDb = inMemoryDb.users.find((u) => u.email === "mariana@beta.com");
      assert.ok(userInDb);
      assert.strictEqual(userInDb.termsVersion, TERMS_VERSION);
      assert.ok(userInDb.termsAcceptedAt instanceof Date);
    });

    test("Registro com e-mail duplicado deve retornar 409", async () => {
      inMemoryDb.users.push({
        id: "u-existente",
        email: "mariana@duplicado.com",
        name: "Existente",
        status: "ACTIVE",
      });

      const req = new NextRequest("http://localhost:3000/api/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "register",
          officeName: "Studio Novo",
          name: "Mariana Novo",
          email: "mariana@duplicado.com",
          password: "senha-segura-123",
          acceptTerms: true,
        }),
      });

      const res = await authHandler.POST(req);
      assert.strictEqual(res.status, 409);
      const json = await res.json();
      assert.ok(json.error.toLowerCase().includes("já existe uma conta cadastrada"));
    });

    test("Login com senha incorreta deve retornar 401", async () => {
      const hash = await bcrypt.hash("senha-correta-123", 10);
      const tenant = await inMemoryDb.getPrismaClient().tenant.create({
        data: { name: "Studio Login", slug: "studio-login", plan: "PRO" },
      });
      inMemoryDb.users.push({
        id: "u-login",
        tenantId: tenant.id,
        email: "login@studio.com",
        passwordHash: hash,
        status: "ACTIVE",
        role: "OWNER",
        tokenVersion: 1,
      });

      const req = new NextRequest("http://localhost:3000/api/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "login",
          email: "login@studio.com",
          password: "senha-totalmente-errada",
        }),
      });

      const res = await authHandler.POST(req);
      assert.strictEqual(res.status, 401);
      const json = await res.json();
      assert.ok(json.error.includes("Credenciais inválidas"));
    });

    test("Rate limiting de autenticação deve retornar 429 após exceder 15 requisições por minuto", async () => {
      const clientIp = "192.168.10.99";
      let lastStatus = 200;

      for (let i = 0; i < 17; i++) {
        const req = new NextRequest("http://localhost:3000/api/auth", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": clientIp,
          },
          body: JSON.stringify({
            action: "login",
            email: "brute@force.com",
            password: "wrong",
          }),
        });
        const res = await authHandler.POST(req);
        lastStatus = res.status;
      }

      assert.strictEqual(lastStatus, 429, "Deve ter ativado rate limit com 429");
    });
  });

  // -------------------------------------------------------------
  // B) OBRAS: CRIAÇÃO, EDIÇÃO E EXCLUSÃO
  // -------------------------------------------------------------
  describe("B) Obras (/api/projects)", () => {
    let authUser;
    let authTenant;

    beforeEach(async () => {
      authTenant = await inMemoryDb.getPrismaClient().tenant.create({
        data: { id: "tnt-obra", name: "Studio Obras", slug: "studio-obras", plan: "PRO" },
      });
      authUser = {
        id: "usr-obra",
        tenantId: authTenant.id,
        email: "arquiteta@obras.com",
        name: "Arquiteta Responsável",
        role: "OWNER",
        status: "ACTIVE",
        tokenVersion: 1,
      };
      inMemoryDb.users.push(authUser);

      const token = signToken({
        userId: authUser.id,
        tenantId: authTenant.id,
        email: authUser.email,
        name: authUser.name,
        role: authUser.role,
        tokenVersion: 1,
      });
      setSessionCookieValue(token);
    });

    test("Criar obra deve gravar portalPin como hash bcrypt e NUNCA em texto plano", async () => {
      const rawPin = "9876";
      const req = new NextRequest("http://localhost:3000/api/projects", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Residência Alphaville Jardins",
          portalPin: rawPin,
        }),
      });

      const res = await projectsHandler.POST(req);
      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.strictEqual(json.success, true);

      // Localiza no banco
      const createdProj = inMemoryDb.projects.find((p) => p.name === "Residência Alphaville Jardins");
      assert.ok(createdProj, "Obra deve existir no banco de dados.");
      assert.notStrictEqual(createdProj.portalPin, rawPin, "PIN NUNCA pode ser armazenado em texto plano!");
      assert.ok(createdProj.portalPin.startsWith("$2a$") || createdProj.portalPin.startsWith("$2b$"));
      const isMatch = await bcrypt.compare(rawPin, createdProj.portalPin);
      assert.strictEqual(isMatch, true, "Hash bcrypt do PIN deve ser válido e conferir.");
    });

    test("Editar obra com datas válidas deve atualizar com sucesso", async () => {
      const proj = await inMemoryDb.getPrismaClient().project.create({
        data: {
          id: "proj-edit-1",
          tenantId: authTenant.id,
          name: "Reforma Loft",
        },
      });

      const req = new NextRequest("http://localhost:3000/api/projects/proj-edit-1", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          startDateExpected: "2026-04-01",
          endDateExpected: "2026-08-30",
        }),
      });

      const res = await projectDetailHandler.PATCH(req, {
        params: Promise.resolve({ id: proj.id }),
      });

      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.strictEqual(json.success, true);
      const updatedProj = inMemoryDb.projects.find((p) => p.id === proj.id);
      assert.ok(updatedProj.startDateExpected);
      assert.ok(updatedProj.endDateExpected);
    });

    test("Editar obra com datas inválidas (tipo incorreto) deve retornar erro 400", async () => {
      const proj = await inMemoryDb.getPrismaClient().project.create({
        data: {
          id: "proj-edit-invalid",
          tenantId: authTenant.id,
          name: "Reforma Cobertura",
        },
      });

      const req = new NextRequest("http://localhost:3000/api/projects/proj-edit-invalid", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          startDateExpected: 1743321600000, // número/timestamp bruto não aceito pelo schema
        }),
      });

      const res = await projectDetailHandler.PATCH(req, {
        params: Promise.resolve({ id: proj.id }),
      });

      assert.strictEqual(res.status, 400);
    });

    test("Excluir etapa deve remover com sucesso", async () => {
      const proj = await inMemoryDb.getPrismaClient().project.create({
        data: { id: "proj-del-st", tenantId: authTenant.id, name: "Obra Etapa" },
      });
      const stage = await inMemoryDb.getPrismaClient().stage.create({
        data: { id: "stage-10", projectId: proj.id, name: "Alvenaria", weight: 2 },
      });

      const req = new NextRequest(
        `http://localhost:3000/api/projects/${proj.id}/stages?stageId=${stage.id}`,
        { method: "DELETE" }
      );

      const res = await stagesHandler.DELETE(req, {
        params: Promise.resolve({ id: proj.id }),
      });

      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.strictEqual(json.success, true);
      const found = inMemoryDb.stages.find((s) => s.id === stage.id);
      assert.strictEqual(found, undefined, "Etapa deve ter sido excluída.");
    });

    test("Excluir relato do diário de obra deve remover com sucesso", async () => {
      const proj = await inMemoryDb.getPrismaClient().project.create({
        data: { id: "proj-del-up", tenantId: authTenant.id, name: "Obra Relato" },
      });
      const update = await inMemoryDb.getPrismaClient().projectUpdate.create({
        data: {
          id: "up-20",
          projectId: proj.id,
          title: "Concretagem laje",
          description: "Concretagem concluída",
        },
      });

      const req = new NextRequest(
        `http://localhost:3000/api/projects/${proj.id}/updates?updateId=${update.id}`,
        { method: "DELETE" }
      );

      const res = await updatesHandler.DELETE(req, {
        params: Promise.resolve({ id: proj.id }),
      });

      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.strictEqual(json.success, true);
      const found = inMemoryDb.projectUpdates.find((u) => u.id === update.id);
      assert.strictEqual(found, undefined, "Relato deve ter sido excluído.");
    });
  });

  // -------------------------------------------------------------
  // C) EXCLUSÃO DEFINITIVA DE CONTA (DELETE /api/account)
  // -------------------------------------------------------------
  describe("C) DELETE /api/account (Exclusão Definitiva LGPD)", () => {
    let ownerUser;
    let ownerTenant;

    beforeEach(async () => {
      ownerTenant = await inMemoryDb.getPrismaClient().tenant.create({
        data: {
          id: "tnt-owner-del",
          name: "Studio Exclusao",
          slug: "studio-exclusao",
          plan: "PRO",
          stripeSubscriptionId: "sub_ativa_123",
        },
      });
      const passwordHash = await bcrypt.hash("minha-senha-correta", 10);
      ownerUser = {
        id: "usr-owner-del",
        tenantId: ownerTenant.id,
        email: "dono@exclusao.com",
        passwordHash,
        name: "Arquiteta Titular",
        role: "OWNER",
        status: "ACTIVE",
        tokenVersion: 1,
      };
      inMemoryDb.users.push(ownerUser);

      // Injeta obras, etapas e relatos
      const p = await inMemoryDb.getPrismaClient().project.create({
        data: {
          id: "proj-del-lgpd",
          tenantId: ownerTenant.id,
          name: "Obra Exclusao",
          coverImageUrl: "https://res.cloudinary.com/demo/image/upload/capa.jpg",
        },
      });
      await inMemoryDb.getPrismaClient().stage.create({
        data: { id: "st-del", projectId: p.id, name: "Fundação" },
      });
      await inMemoryDb.getPrismaClient().projectUpdate.create({
        data: {
          id: "up-del",
          projectId: p.id,
          title: "Foto",
          description: "Relato",
          imagesJson: JSON.stringify(["https://res.cloudinary.com/demo/image/upload/foto1.jpg"]),
        },
      });

      const token = signToken({
        userId: ownerUser.id,
        tenantId: ownerTenant.id,
        email: ownerUser.email,
        name: ownerUser.name,
        role: ownerUser.role,
        tokenVersion: 1,
      });
      setSessionCookieValue(token);
    });

    test("Sem confirmação válida (senha errada ou texto incorreto) deve retornar 400", async () => {
      const req = new NextRequest("http://localhost:3000/api/account", {
        method: "DELETE",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.88.1" },
        body: JSON.stringify({ confirmationText: "CONFIRMAR" }), // Não é "EXCLUIR"
      });

      const res = await accountHandler.DELETE(req);
      assert.strictEqual(res.status, 400);
      assert.ok(inMemoryDb.tenants.some((t) => t.id === ownerTenant.id), "Tenant NÃO pode ser apagado sem confirmação.");
    });

    test("Se o Stripe falhar (exceto já cancelada), aborta com 500 e NADA é apagado do banco", async () => {
      const dbTenant = inMemoryDb.tenants.find((t) => t.id === ownerTenant.id);
      dbTenant.stripeSubscriptionId = "sub_failing_stripe";

      const req = new NextRequest("http://localhost:3000/api/account", {
        method: "DELETE",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.88.2" },
        body: JSON.stringify({ confirmationText: "EXCLUIR" }),
      });

      const res = await accountHandler.DELETE(req);
      assert.strictEqual(res.status, 500);

      // Garante que o banco continua 100% intacto
      assert.ok(inMemoryDb.tenants.some((t) => t.id === ownerTenant.id), "Tenant deve ser preservado se Stripe falhar!");
      assert.ok(inMemoryDb.projects.some((p) => p.tenantId === ownerTenant.id), "Obras preservadas!");
    });

    test("Se Cloudinary falhar, exclusão de banco segue e registra em PendingAssetCleanup", async () => {
      const p = inMemoryDb.projects.find((item) => item.id === "proj-del-lgpd");
      p.coverImageUrl = "https://res.cloudinary.com/demo/image/upload/fail_cloudinary.jpg";

      const req = new NextRequest("http://localhost:3000/api/account", {
        method: "DELETE",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.88.3" },
        body: JSON.stringify({ confirmationText: "EXCLUIR" }),
      });

      const res = await accountHandler.DELETE(req);
      assert.strictEqual(res.status, 200);

      // Banco expurgado
      assert.strictEqual(inMemoryDb.tenants.some((t) => t.id === ownerTenant.id), false);
      // Registrado no cleanup pendente
      assert.ok(inMemoryDb.pendingAssetCleanups.length > 0, "Deve registrar em PendingAssetCleanup");
    });

    test("Usuário não-OWNER (STAFF) remove só a si mesmo e não apaga tenant ou dados de outros", async () => {
      const staffUser = {
        id: "usr-staff",
        tenantId: ownerTenant.id,
        email: "staff@exclusao.com",
        name: "Arquiteta Estagiária",
        role: "STAFF",
        status: "ACTIVE",
        tokenVersion: 1,
      };
      inMemoryDb.users.push(staffUser);

      const token = signToken({
        userId: staffUser.id,
        tenantId: ownerTenant.id,
        email: staffUser.email,
        name: staffUser.name,
        role: staffUser.role,
        tokenVersion: 1,
      });
      setSessionCookieValue(token);

      const req = new NextRequest("http://localhost:3000/api/account", {
        method: "DELETE",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.88.4" },
        body: JSON.stringify({ confirmationText: "EXCLUIR" }),
      });

      const res = await accountHandler.DELETE(req);
      assert.strictEqual(res.status, 200);

      // Staff removido
      assert.strictEqual(inMemoryDb.users.some((u) => u.id === staffUser.id), false);
      // Tenant e Dono continuam existindo
      assert.ok(inMemoryDb.tenants.some((t) => t.id === ownerTenant.id));
      assert.ok(inMemoryDb.users.some((u) => u.id === ownerUser.id));
    });
  });

  // -------------------------------------------------------------
  // D) CRON JOBS (/api/cron/*)
  // -------------------------------------------------------------
  describe("D) Rotas de Cron (/api/cron/*)", () => {
    test("check-trials e purge-logs retornam 401 sem CRON_SECRET ou com token incorreto", async () => {
      // 1. Sem header
      const req1 = new NextRequest("http://localhost:3000/api/cron/check-trials");
      const res1 = await checkTrialsHandler.GET(req1);
      assert.strictEqual(res1.status, 401);

      // 2. Token incorreto
      const req2 = new NextRequest("http://localhost:3000/api/cron/purge-logs", {
        headers: { authorization: "Bearer token-invalido-errado" },
      });
      const res2 = await purgeLogsHandler.POST(req2);
      assert.strictEqual(res2.status, 401);
    });

    test("purge-logs com token correto remove logs com mais de 90 dias e preserva logs recentes", async () => {
      const now = Date.now();
      const oldLog = {
        id: "log-antigo",
        createdAt: new Date(now - 95 * 24 * 60 * 60 * 1000), // 95 dias atrás
        path: "/api/old",
      };
      const recentLog = {
        id: "log-recente",
        createdAt: new Date(now - 10 * 24 * 60 * 60 * 1000), // 10 dias atrás
        path: "/api/recent",
      };

      inMemoryDb.accessLogs.push(oldLog, recentLog);

      const req = new NextRequest("http://localhost:3000/api/cron/purge-logs", {
        method: "POST",
        headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
      });

      const res = await purgeLogsHandler.POST(req);
      assert.strictEqual(res.status, 200);

      // Garante que o log de 95 dias foi expurgado e o de 10 dias continua
      assert.strictEqual(inMemoryDb.accessLogs.some((l) => l.id === "log-antigo"), false);
      assert.strictEqual(inMemoryDb.accessLogs.some((l) => l.id === "log-recente"), true);
    });
  });

  // -------------------------------------------------------------
  // E) WEBHOOK STRIPE (/api/billing/webhook)
  // -------------------------------------------------------------
  describe("E) Webhook Stripe (/api/billing/webhook)", () => {
    test("Assinatura inválida no webhook deve ser rejeitada com 400", async () => {
      const req = new NextRequest("http://localhost:3000/api/billing/webhook", {
        method: "POST",
        headers: { "stripe-signature": "invalid_sig" },
        body: JSON.stringify({ type: "invoice.payment_failed" }),
      });

      const res = await billingWebhookHandler.POST(req);
      assert.strictEqual(res.status, 400);
    });

    test("Falha de cobrança grava pastDueSince; pagamento confirmado limpa", async () => {
      const tenant = await inMemoryDb.getPrismaClient().tenant.create({
        data: {
          id: "tnt-stripe-flow",
          name: "Studio Fluxo",
          slug: "studio-fluxo",
          plan: "PRO",
          status: "ACTIVE",
          stripeSubscriptionId: "sub_flow_123",
          pastDueSince: null,
        },
      });

      // 1. Falha de cobrança (invoice.payment_failed)
      const failedReq = new NextRequest("http://localhost:3000/api/billing/webhook", {
        method: "POST",
        headers: { "stripe-signature": "valid_sig" },
        body: JSON.stringify({
          type: "invoice.payment_failed",
          data: {
            object: {
              subscription: "sub_flow_123",
            },
          },
        }),
      });

      const failedRes = await billingWebhookHandler.POST(failedReq);
      assert.strictEqual(failedRes.status, 200);
      const pastDueTenant = inMemoryDb.tenants.find((t) => t.id === tenant.id);
      assert.strictEqual(pastDueTenant.status, "PAST_DUE");
      assert.ok(pastDueTenant.pastDueSince, "pastDueSince deve ter sido preenchido");

      // 2. Pagamento confirmado (invoice.payment_succeeded)
      const successReq = new NextRequest("http://localhost:3000/api/billing/webhook", {
        method: "POST",
        headers: { "stripe-signature": "valid_sig" },
        body: JSON.stringify({
          type: "invoice.payment_succeeded",
          data: {
            object: {
              subscription: "sub_flow_123",
            },
          },
        }),
      });

      const successRes = await billingWebhookHandler.POST(successReq);
      assert.strictEqual(successRes.status, 200);
      const activeTenant = inMemoryDb.tenants.find((t) => t.id === tenant.id);
      assert.strictEqual(activeTenant.status, "ACTIVE");
      assert.strictEqual(activeTenant.pastDueSince, null, "pastDueSince deve ter sido limpo");
    });
  });

  // -------------------------------------------------------------
  // F) PORTAL DO CLIENTE (/api/client/portal/[token])
  // -------------------------------------------------------------
  describe("F) Portal do Cliente (/api/client/portal/[token])", () => {
    test("PIN incorreto não devolve dados e retorna 401", async () => {
      const hash = await bcrypt.hash("1234", 10);
      const proj = await inMemoryDb.getPrismaClient().project.create({
        data: {
          id: "proj-portal-pin",
          name: "Casa Lagoa",
          magicToken: "token-secreto-pin",
          portalPin: hash,
        },
      });

      const req = new NextRequest("http://localhost:3000/api/client/portal/token-secreto-pin", {
        headers: { "x-portal-pin": "9999" }, // PIN errado
      });

      const res = await clientPortalHandler.GET(req, {
        params: Promise.resolve({ token: "token-secreto-pin" }),
      });

      assert.strictEqual(res.status, 401);
      const json = await res.json();
      assert.strictEqual(json.requiresPin, true);
      assert.strictEqual(json.stages, undefined, "Dados das etapas não podem vazar");
    });

    test("6ª tentativa de PIN incorreto no mesmo IP/token deve retornar 429", async () => {
      const hash = await bcrypt.hash("1234", 10);
      await inMemoryDb.getPrismaClient().project.create({
        data: {
          id: "proj-portal-rate",
          name: "Casa Serra",
          magicToken: "token-rate-pin",
          portalPin: hash,
        },
      });

      let lastStatus = 200;
      const clientIp = "187.32.44.12";

      for (let i = 0; i < 6; i++) {
        const req = new NextRequest("http://localhost:3000/api/client/portal/token-rate-pin", {
          headers: {
            "x-portal-pin": "0000",
            "x-forwarded-for": clientIp,
          },
        });
        const res = await clientPortalHandler.GET(req, {
          params: Promise.resolve({ token: "token-rate-pin" }),
        });
        lastStatus = res.status;
      }

      assert.strictEqual(lastStatus, 429, "6ª tentativa deve retornar 429 Rate Limit");
    });

    test("PAST_DUE após 7 dias de tolerância bloqueia acesso ao portal com 403", async () => {
      const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);
      const tenant = await inMemoryDb.getPrismaClient().tenant.create({
        data: {
          id: "tnt-past-due-portal",
          name: "Studio Vencido",
          slug: "studio-vencido",
          status: "PAST_DUE",
          pastDueSince: eightDaysAgo,
        },
      });

      await inMemoryDb.getPrismaClient().project.create({
        data: {
          id: "proj-past-due",
          tenantId: tenant.id,
          name: "Obra Suspensa",
          magicToken: "token-past-due",
        },
      });

      const req = new NextRequest("http://localhost:3000/api/client/portal/token-past-due");
      const res = await clientPortalHandler.GET(req, {
        params: Promise.resolve({ token: "token-past-due" }),
      });

      assert.strictEqual(res.status, 403);
      const json = await res.json();
      assert.ok(json.error.includes("temporariamente suspenso"));
    });

    test("Token 'demo' (alias) resolve com 200 a obra de exemplo pública", async () => {
      await inMemoryDb.getPrismaClient().project.create({
        data: {
          id: "proj-demo-publica",
          name: "Reforma Completa - Apto Jardins 340m²",
          magicToken: "jardins-340-token-demo",
        },
      });

      const req = new NextRequest("http://localhost:3000/api/client/portal/demo");
      const res = await clientPortalHandler.GET(req, {
        params: Promise.resolve({ token: "demo" }),
      });

      assert.strictEqual(res.status, 200, "Alias 'demo' deve resolver com status 200");
      const json = await res.json();
      assert.strictEqual(json.project.name, "Reforma Completa - Apto Jardins 340m²");
    });
  });
});
