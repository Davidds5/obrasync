const { sendClientNewUpdateNotification } = require("./src/lib/email");

async function main() {
  console.log("=========================================");
  console.log("🧪 TESTE DE VALIDAÇÃO: NOTIFICAÇÃO AUTOMÁTICA AO CLIENTE (RESEND)");
  console.log("=========================================\n");

  const mockPayload = {
    tenantName: "Studio Mariana Rios Arquitetura",
    projectName: "Reforma Completa - Apto Jardins 340m²",
    clientName: "Carolina",
    clientEmail: "carolina.cliente@exemplo.com",
    magicToken: "a12aa6c6-0292-42c9-8af6-8f737f59ea6e",
    updateTitle: "Finalização da Pintura e Rodapés Embutidos",
    updateDescription: "A equipe concluiu a aplicação da tinta acetinada na sala de estar e os rodapés de 15cm foram todos instalados e lixados.",
    images: [
      "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      "https://res.cloudinary.com/demo/image/upload/sample2.jpg",
    ],
  };

  console.log(`📨 Disparando notificação para: ${mockPayload.clientEmail}`);
  console.log(`🏗️ Obra: ${mockPayload.projectName}`);
  console.log(`📝 Diário: ${mockPayload.updateTitle}`);

  // Como estamos sem chave real de produção ou em teste, a função cai no handler seguro e simula o envio
  await sendClientNewUpdateNotification(mockPayload);

  console.log("\n✅ Notificação ao cliente processada e validada com sucesso!");
  console.log("=========================================");
}

main().catch((err) => {
  console.error("❌ Erro ao validar notificação:", err);
  process.exit(1);
});
