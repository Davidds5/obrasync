const https = require("https");
const http = require("http");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const CONFIG = {
  baseUrl: process.env.BASE_URL || "https://obrasync-bf1t.onrender.com",
  token: process.env.MAGIC_TOKEN || "",
  concurrencySteps: [10, 50, 200, 500, 1000],
};

function makeRequest(url) {
  return new Promise((resolve) => {
    const start = Date.now();
    const client = url.startsWith("https") ? https : http;

    const req = client.get(
      url,
      {
        headers: {
          "User-Agent": "ObraSync-StressTester/1.0",
          Accept: "application/json",
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            duration: Date.now() - start,
            success: res.statusCode >= 200 && res.statusCode < 400,
            rateLimited: res.statusCode === 429,
            serverError: res.statusCode >= 500,
          });
        });
      }
    );

    req.on("error", (err) => {
      resolve({
        status: 0,
        duration: Date.now() - start,
        success: false,
        error: err.message,
        serverError: true,
      });
    });

    req.setTimeout(15000, () => {
      req.destroy();
      resolve({
        status: 408,
        duration: Date.now() - start,
        success: false,
        timeout: true,
        serverError: true,
      });
    });
  });
}

async function runStage(concurrency, testUrl, title) {
  console.log(`\n🔥 [${title}] Disparando lote com Concorrência de ${concurrency} requisições simultâneas...`);

  const promises = [];
  for (let i = 0; i < concurrency; i++) {
    promises.push(makeRequest(testUrl));
  }

  const results = await Promise.all(promises);

  const durations = results.map((r) => r.duration).sort((a, b) => a - b);
  const successCount = results.filter((r) => r.success).length;
  const rateLimitCount = results.filter((r) => r.rateLimited).length;
  const errorCount = results.filter((r) => r.serverError).length;

  const avg = (durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(0);
  const p50 = durations[Math.floor(durations.length * 0.5)] || 0;
  const p95 = durations[Math.floor(durations.length * 0.95)] || 0;
  const p99 = durations[Math.floor(durations.length * 0.99)] || 0;
  const max = durations[durations.length - 1] || 0;

  console.log(`📊 [Resultados para ${concurrency} VUs]:`);
  console.log(`   ✅ Sucesso (2xx): ${successCount}/${concurrency} (${((successCount / concurrency) * 100).toFixed(1)}%)`);
  console.log(`   🛡️ Bloqueadas pelo Rate Limit (429): ${rateLimitCount}`);
  console.log(`   ❌ Erros 5xx / Timeouts: ${errorCount}`);
  console.log(`   ⏱️ Latência Média: ${avg}ms | p50: ${p50}ms | p95: ${p95}ms | p99: ${p99}ms | Max: ${max}ms`);
}

async function main() {
  console.log(`=======================================================`);
  console.log(`🚀 OBRASYNC — TESTE DE ESTRESSE & CARGA MULTI-TENANT`);
  console.log(`Alvo: ${CONFIG.baseUrl}`);
  console.log(`=======================================================`);

  // Se não foi passado MAGIC_TOKEN por variável, tenta buscar um token real no banco
  let token = CONFIG.token;
  if (!token) {
    try {
      const firstProject = await prisma.project.findFirst({
        where: { deletedAt: null },
        select: { magicToken: true, name: true },
      });
      if (firstProject?.magicToken) {
        token = firstProject.magicToken;
        console.log(`🔍 Obra encontrada para teste: "${firstProject.name}" (Token: ${token})`);
      }
    } catch {
      // Ignora se não conseguir conectar localmente
    }
  }

  // 1. Teste de Carga no Liveness Probe / Health Check
  const healthUrl = `${CONFIG.baseUrl}/api/health`;
  console.log(`\n--- FASE 1: TESTE DE RESILIÊNCIA NO ENDPOINT /api/health ---`);
  for (const step of [10, 50, 200, 500, 1000]) {
    await runStage(step, healthUrl, "HealthCheck Probe");
    await new Promise((r) => setTimeout(r, 1500));
  }

  // 2. Teste de Carga no Portal do Cliente (se houver token)
  if (token) {
    const portalUrl = `${CONFIG.baseUrl}/api/client/portal/${token}?page=1&limit=6`;
    console.log(`\n--- FASE 2: TESTE DE ESTRESSE NO PORTAL DO CLIENTE (DEEP JOIN) ---`);
    for (const step of [10, 50, 200, 500, 1000]) {
      await runStage(step, portalUrl, "Portal do Cliente");
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  console.log(`\n🏁 Teste de estresse concluído com sucesso!`);
  console.log(`Copie e cole toda a saída acima aqui para fazermos a análise da Etapa 4.`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error("Erro no runner de estresse:", err);
  process.exit(1);
});
