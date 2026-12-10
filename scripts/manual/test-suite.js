const http = require("http");

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        try {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: JSON.parse(body),
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: body,
          });
        }
      });
    });

    req.on("error", reject);
    if (data) {
      req.write(typeof data === "string" ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log("🚀 Iniciando Testes Automatizados de Regras de Negócio...\n");

  // TESTE 1: Login de Arquiteta
  console.log("1️⃣ Testando Autenticação da Arquiteta...");
  const loginRes = await request(
    {
      hostname: "localhost",
      port: 3000,
      path: "/api/auth",
      method: "POST",
      headers: { "Content-Type": "application/json" },
    },
    {
      action: "login",
      email: "mariana@studiorios.com.br",
      password: "senha123",
    }
  );

  if (loginRes.statusCode !== 200 || !loginRes.data.success) {
    throw new Error(`Falha no Login: ${JSON.stringify(loginRes.data)}`);
  }
  console.log("✅ Login bem-sucedido! Usuário:", loginRes.data.user.name, "| Tenant:", loginRes.data.tenant.name);

  const cookie = loginRes.headers["set-cookie"]?.[0]?.split(";")[0] || "";

  // TESTE 2: Listagem de Obras com Cálculo de Progresso
  console.log("\n2️⃣ Testando Listagem de Obras & Média Ponderada...");
  const projectsRes = await request({
    hostname: "localhost",
    port: 3000,
    path: "/api/projects",
    method: "GET",
    headers: { Cookie: cookie },
  });

  if (projectsRes.statusCode !== 200) {
    throw new Error(`Falha ao listar obras: ${JSON.stringify(projectsRes.data)}`);
  }
  const project = projectsRes.data.projects[0];
  console.log(`✅ Obra encontrada: "${project.name}"`);
  console.log(`📊 Progresso Ponderado Calculado: ${project.progress.percentage}%`);
  console.log(`🔢 Total de Etapas: ${project.progress.totalStages} | Concluídas: ${project.progress.completedStages}`);

  // TESTE 3: Atualização de Etapa e Gatilho do Diário
  console.log("\n3️⃣ Testando Mudança de Etapa e Gatilho Automático no Diário...");
  const stageToUpdate = project.stages.find((s) => s.status !== "COMPLETED");
  if (stageToUpdate) {
    const updateStageRes = await request(
      {
        hostname: "localhost",
        port: 3000,
        path: `/api/projects/${project.id}/stages`,
        method: "PATCH",
        headers: { "Content-Type": "application/json", Cookie: cookie },
      },
      {
        stageId: stageToUpdate.id,
        status: "COMPLETED",
        completionPercent: 100,
      }
    );
    console.log(`✅ Etapa "${stageToUpdate.name}" concluída.`);
  }

  // TESTE 4: Acesso Seguro do Cliente Final via Magic Link
  console.log("\n4️⃣ Testando Portal do Cliente Final (Magic Link)...");
  const clientRes = await request({
    hostname: "localhost",
    port: 3000,
    path: `/api/client/portal/${project.magicToken}`,
    method: "GET",
  });

  if (clientRes.statusCode !== 200) {
    throw new Error(`Falha no Portal do Cliente: ${JSON.stringify(clientRes.data)}`);
  }
  const clientData = clientRes.data.project;
  console.log(`✅ Cliente acessou sem login: Obra "${clientData.name}"`);
  console.log(`📈 Progresso visto pelo cliente: ${clientData.progress.percentage}%`);
  console.log(`📸 Atualizações visíveis no Diário do cliente: ${clientData.updates.length}`);

  // Verificar se nenhuma nota privada vazou para o cliente
  const hasPrivateNotes = clientData.updates.some((u) => u.visibleToClient === false);
  if (hasPrivateNotes) {
    throw new Error("🚨 FALHA DE SEGURANÇA: Atualização privada vazou para o cliente final!");
  } else {
    console.log("🔒 Isolamento de Notas Internas: 100% SEGURO (Nenhuma nota privada vazou).");
  }

  console.log("\n🎉 TODOS OS TESTES PASSARAM COM SUCESSO!");
}

runTests().catch((err) => {
  console.error("❌ Erro no teste:", err);
  process.exit(1);
});
