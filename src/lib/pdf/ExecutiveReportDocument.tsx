import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";

// 📐 Design System Editorial para Relatórios Arquitetônicos ObraSync
const styles = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingBottom: 48,
    paddingHorizontal: 40,
    backgroundColor: "#ffffff",
    fontFamily: "Helvetica",
    color: "#1e293b",
  },
  // Cabeçalho Principal
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 1.5,
    borderBottomColor: "#0f172a",
    paddingBottom: 16,
    marginBottom: 20,
  },
  tenantInfo: {
    maxWidth: "60%",
  },
  tenantName: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  tenantSub: {
    fontSize: 8.5,
    color: "#64748b",
    marginTop: 2,
    letterSpacing: 0.3,
  },
  reportBadgeContainer: {
    alignItems: "flex-end",
  },
  reportBadge: {
    backgroundColor: "#0f172a",
    color: "#ffffff",
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 3,
    letterSpacing: 0.5,
  },
  reportDate: {
    fontSize: 8,
    color: "#64748b",
    marginTop: 4,
  },
  // Seção Hero / Resumo da Obra
  heroCard: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 6,
    padding: 16,
    marginBottom: 20,
  },
  projectName: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
    marginBottom: 4,
  },
  projectLocation: {
    fontSize: 9.5,
    color: "#475569",
    marginBottom: 12,
  },
  metaGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 10,
    marginTop: 4,
  },
  metaItem: {
    flexDirection: "column",
    width: "24%",
  },
  metaLabel: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
  },
  // Barra de Progresso Global
  progressSection: {
    marginBottom: 22,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  progressPercent: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    color: "#b45309",
  },
  progressBarBg: {
    height: 8,
    backgroundColor: "#e2e8f0",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#b45309",
    borderRadius: 4,
  },
  // Tabela de Etapas
  table: {
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 6,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#0f172a",
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  tableHeaderCell: {
    color: "#ffffff",
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    alignItems: "center",
  },
  tableRowEven: {
    backgroundColor: "#f8fafc",
  },
  colStageName: { width: "46%" },
  colStageStatus: { width: "24%" },
  colStageProgress: { width: "30%", textAlign: "right" },
  stageText: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: "#1e293b",
  },
  statusBadge: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 3,
    alignSelf: "flex-start",
  },
  statusCompleted: {
    backgroundColor: "#dcfce7",
    color: "#15803d",
  },
  statusInProgress: {
    backgroundColor: "#fef3c7",
    color: "#b45309",
  },
  statusPending: {
    backgroundColor: "#f1f5f9",
    color: "#64748b",
  },
  // Seção Diário com Fotos
  updatesSection: {
    marginTop: 4,
  },
  updateCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 6,
    padding: 12,
    marginBottom: 14,
  },
  updateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#f8fafc",
    paddingBottom: 4,
  },
  updateTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
  },
  updateDate: {
    fontSize: 8,
    color: "#64748b",
  },
  updateDescription: {
    fontSize: 8.5,
    color: "#334155",
    lineHeight: 1.4,
    marginBottom: 8,
  },
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 6,
  },
  photoItem: {
    width: "48%",
    height: 110,
    borderRadius: 4,
    backgroundColor: "#e2e8f0",
    objectFit: "cover",
  },
  // Rodapé Fixo
  footer: {
    position: "absolute",
    bottom: 24,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 8,
  },
  footerText: {
    fontSize: 7.5,
    color: "#94a3b8",
  },
  pageNumber: {
    fontSize: 7.5,
    color: "#94a3b8",
    fontFamily: "Helvetica-Bold",
  },
});

export interface ReportData {
  tenantName: string;
  projectName: string;
  clientName?: string | null;
  address?: string | null;
  status: string;
  startDateExpected?: string | null;
  endDateExpected?: string | null;
  progressPercent: number;
  generatedAt: string;
  stages: Array<{
    id: string;
    name: string;
    status: string;
    completionPercent: number;
  }>;
  recentUpdates: Array<{
    id: string;
    title: string;
    description: string;
    createdAt: string;
    images: string[];
  }>;
}

const formatStatus = (status: string) => {
  switch (status) {
    case "COMPLETED":
      return "Concluída";
    case "IN_PROGRESS":
      return "Em Andamento";
    case "PLANNING":
      return "Planejamento";
    case "PAUSED":
      return "Pausada";
    default:
      return status;
  }
};

export const ExecutiveReportDocument: React.FC<{ data: ReportData }> = ({ data }) => {
  return (
    <Document title={`Relatorio-${data.projectName}`} author={data.tenantName}>
      <Page size="A4" style={styles.page}>
        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={styles.tenantInfo}>
            <Text style={styles.tenantName}>{data.tenantName}</Text>
            <Text style={styles.tenantSub}>Gestão e Acompanhamento Executivo de Obras</Text>
          </View>
          <View style={styles.reportBadgeContainer}>
            <Text style={styles.reportBadge}>RELATÓRIO EXECUTIVO</Text>
            <Text style={styles.reportDate}>Emitido em: {data.generatedAt}</Text>
          </View>
        </View>

        {/* Resumo da Obra */}
        <View style={styles.heroCard}>
          <Text style={styles.projectName}>{data.projectName}</Text>
          <Text style={styles.projectLocation}>
            {data.address || "Endereço não informado"}
          </Text>

          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Cliente</Text>
              <Text style={styles.metaValue}>{data.clientName || "Não especificado"}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Status Atual</Text>
              <Text style={styles.metaValue}>{formatStatus(data.status)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Início Previsto</Text>
              <Text style={styles.metaValue}>{data.startDateExpected || "—"}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Término Previsto</Text>
              <Text style={styles.metaValue}>{data.endDateExpected || "—"}</Text>
            </View>
          </View>
        </View>

        {/* Barra de Progresso Geral */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.sectionTitle}>Evolução Geral da Obra</Text>
            <Text style={styles.progressPercent}>{data.progressPercent}% Concluído</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(Math.max(data.progressPercent, 0), 100)}%` },
              ]}
            />
          </View>
        </View>

        {/* Quadro de Etapas */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.colStageName]}>Etapa Construtiva</Text>
            <Text style={[styles.tableHeaderCell, styles.colStageStatus]}>Status</Text>
            <Text style={[styles.tableHeaderCell, styles.colStageProgress]}>Progresso</Text>
          </View>
          {data.stages.map((stage, idx) => {
            const isDone = stage.status === "COMPLETED" || stage.completionPercent === 100;
            const isInProg = stage.status === "IN_PROGRESS" || (stage.completionPercent > 0 && stage.completionPercent < 100);

            return (
              <View
                key={stage.id || idx}
                style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowEven : {}]}
              >
                <View style={styles.colStageName}>
                  <Text style={styles.stageText}>{stage.name}</Text>
                </View>
                <View style={styles.colStageStatus}>
                  <Text
                    style={[
                      styles.statusBadge,
                      isDone
                        ? styles.statusCompleted
                        : isInProg
                        ? styles.statusInProgress
                        : styles.statusPending,
                    ]}
                  >
                    {isDone ? "Concluída" : isInProg ? "Em Andamento" : "Não Iniciada"}
                  </Text>
                </View>
                <View style={styles.colStageProgress}>
                  <Text style={styles.stageText}>{stage.completionPercent}%</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Diários Recentes */}
        {data.recentUpdates && data.recentUpdates.length > 0 && (
          <View style={styles.updatesSection}>
            <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>
              Registros e Diário de Campo Recente
            </Text>
            {data.recentUpdates.slice(0, 3).map((up) => (
              <View key={up.id} style={styles.updateCard} wrap={false}>
                <View style={styles.updateHeader}>
                  <Text style={styles.updateTitle}>{up.title}</Text>
                  <Text style={styles.updateDate}>{up.createdAt}</Text>
                </View>
                {up.description ? (
                  <Text style={styles.updateDescription}>{up.description}</Text>
                ) : null}
                {up.images && up.images.length > 0 && (
                  <View style={styles.photoGrid}>
                    {up.images.slice(0, 2).map((imgUrl, imgIdx) => (
                      <Image key={imgIdx} src={imgUrl} style={styles.photoItem} />
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Rodapé Fixo */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            ObraSync — Plataforma de Gestão e Acompanhamento de Obras
          </Text>
          <Text
            style={styles.pageNumber}
            render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
};
