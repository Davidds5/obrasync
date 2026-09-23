async function main() {
  console.log("=================================================");
  console.log("🔍 TESTE REAL: VERIFICAÇÃO DO WEBHOOK NO RENDER");
  console.log("URL Alvo: https://obrasync-bf1t.onrender.com/api/billing/webhook");
  console.log("=================================================\n");

  const targetUrl = "https://obrasync-bf1t.onrender.com/api/billing/webhook";

  // Teste 1: Envio sem assinatura / payload inválido
  console.log("⚡ [Teste 1] Enviando requisição sem assinatura stripe-signature...");
  try {
    const res = await fetch(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "test.event" }),
    });

    const bodyText = await res.text();
    console.log(`   📡 Status HTTP Recebido: ${res.status} ${res.statusText}`);
    console.log(`   📄 Resposta do Servidor: ${bodyText}`);
  } catch (err) {
    console.error("   ❌ Erro de conexão com o Render:", err.message);
  }

  // Teste 2: Envio com assinatura forjada / inválida
  console.log("\n⚡ [Teste 2] Enviando requisição com assinatura FORJADA (stripe-signature: t=123,v1=fake)...");
  try {
    const res = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "stripe-signature": "t=1727050000,v1=0000000000000000000000000000000000000000000000000000000000000000",
      },
      body: JSON.stringify({ type: "checkout.session.completed", data: { object: { id: "cs_fake" } } }),
    });

    const bodyText = await res.text();
    console.log(`   📡 Status HTTP Recebido: ${res.status} ${res.statusText}`);
    console.log(`   📄 Resposta do Servidor: ${bodyText}`);
  } catch (err) {
    console.error("   ❌ Erro de conexão com o Render:", err.message);
  }
}

main();
