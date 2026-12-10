const fs = require("fs");
const path = require("path");
const React = require("react");
const { renderToFile } = require("@react-pdf/renderer");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("=========================================");
  console.log("🧪 TESTE DE VALIDAÇÃO: RELATÓRIO EXECUTIVO EM PDF");
  console.log("=========================================\n");

  const project = await prisma.project.findFirst({
    where: { deletedAt: null },
    include: {
      stages: { orderBy: { order: "asc" } },
      updates: { where: { visibleToClient: true }, orderBy: { createdAt: "desc" }, take: 4 },
      tenant: { select: { name: true } },
    },
  });

  if (!project) {
    console.error("❌ Nenhuma obra encontrada no banco para teste.");
    process.exit(1);
  }

  console.log(`🔍 Obra selecionada: "${project.name}" (ID: ${project.id})`);
  console.log(`🏢 Escritório: "${project.tenant?.name}"`);
  console.log(`📊 Etapas: ${project.stages.length} | Diários com Fotos: ${project.updates.length}`);

  // Testando renderização estática do JSX compilado ou componente
  console.log("\n⏳ Validando renderização do componente PDF...");

  const { Document, Page, Text, View, Image, StyleSheet } = require("@react-pdf/renderer");

  const styles = StyleSheet.create({
    page: { paddingTop: 36, paddingBottom: 48, paddingHorizontal: 40, backgroundColor: "#ffffff" },
    header: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1.5, borderBottomColor: "#0f172a", paddingBottom: 16, marginBottom: 20 },
    tenantName: { fontSize: 16, fontFamily: "Helvetica-Bold", color: "#0f172a" },
    badge: { backgroundColor: "#0f172a", color: "#ffffff", fontSize: 8, padding: 4, borderRadius: 3 },
    card: { backgroundColor: "#f8fafc", borderWidth: 1, borderColor: "#e2e8f0", padding: 14, borderRadius: 6, marginBottom: 16 },
    title: { fontSize: 16, fontFamily: "Helvetica-Bold", color: "#0f172a", marginBottom: 4 },
    subtitle: { fontSize: 9, color: "#475569" },
    sectionTitle: { fontSize: 11, fontFamily: "Helvetica-Bold", color: "#0f172a", marginTop: 12, marginBottom: 6 },
    tableRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
    stageName: { fontSize: 9, fontFamily: "Helvetica-Bold", color: "#1e293b", width: "50%" },
    stageStatus: { fontSize: 8.5, color: "#0f172a", width: "30%" },
    stagePct: { fontSize: 9, fontFamily: "Helvetica-Bold", color: "#b45309", width: "20%", textAlign: "right" },
  });

  const doc = React.createElement(
    Document,
    { title: `Relatorio-${project.name}` },
    React.createElement(
      Page,
      { size: "A4", style: styles.page },
      React.createElement(
        View,
        { style: styles.header },
        React.createElement(
          View,
          null,
          React.createElement(Text, { style: styles.tenantName }, project.tenant?.name || "ObraSync Studio"),
          React.createElement(Text, { style: { fontSize: 8, color: "#64748b", marginTop: 2 } }, "Gestão e Acompanhamento Executivo de Obras")
        ),
        React.createElement(
          View,
          { style: { alignItems: "flex-end" } },
          React.createElement(Text, { style: styles.badge }, "RELATÓRIO EXECUTIVO"),
          React.createElement(Text, { style: { fontSize: 8, color: "#64748b", marginTop: 4 } }, `Emitido em: ${new Date().toLocaleDateString("pt-BR")}`)
        )
      ),
      React.createElement(
        View,
        { style: styles.card },
        React.createElement(Text, { style: styles.title }, project.name),
        React.createElement(Text, { style: styles.subtitle }, project.address || "Endereço não informado"),
        React.createElement(
          View,
          { style: { flexDirection: "row", justifyContent: "space-between", marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: "#e2e8f0" } },
          React.createElement(Text, { style: { fontSize: 8.5, color: "#334155" } }, `Cliente: ${project.clientName || "Não especificado"}`),
          React.createElement(Text, { style: { fontSize: 8.5, fontFamily: "Helvetica-Bold", color: "#b45309" } }, `Status: ${project.status}`)
        )
      ),
      React.createElement(Text, { style: styles.sectionTitle }, "ETAPAS CONSTRUTIVAS"),
      ...project.stages.map((st) =>
        React.createElement(
          View,
          { key: st.id, style: styles.tableRow },
          React.createElement(Text, { style: styles.stageName }, st.name),
          React.createElement(Text, { style: styles.stageStatus }, st.status),
          React.createElement(Text, { style: styles.stagePct }, `${st.completionPercent}%`)
        )
      )
    )
  );

  const outputPath = path.join(__dirname, "test-relatorio-output.pdf");
  await renderToFile(doc, outputPath);

  const stats = fs.statSync(outputPath);
  console.log(`\n✅ PDF gerado com sucesso!`);
  console.log(`📁 Arquivo salvo em: ${outputPath}`);
  console.log(`📦 Tamanho do arquivo: ${(stats.size / 1024).toFixed(2)} KB`);

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error("❌ Erro ao validar PDF:", err);
  process.exit(1);
});
