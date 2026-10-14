import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { ExecutiveReportDocument, ReportData } from "@/lib/pdf/ExecutiveReportDocument";
import { handleApiError } from "@/lib/api-response";

export const dynamic = "force-dynamic";

/**
 * 📄 Endpoint Público de Demonstração de Relatório Executivo em PDF
 * Permite que visitantes da Landing Page e recrutadores baixem um relatório
 * real renderizado dinamicamente pelo @react-pdf/renderer sem precisar de autenticação prévia.
 */
export async function GET() {
  try {
    const reportData: ReportData = {
      tenantName: "Studio Mariana Rios Arquitetura",
      projectName: "Reforma Completa — Apto Jardins 340m²",
      clientName: "Carolina & Lucas Ferraz",
      address: "Al. Lorena, 1420 - Jardins, São Paulo - SP",
      status: "IN_PROGRESS",
      startDateExpected: "01/06/2026",
      endDateExpected: "30/11/2026",
      progressPercent: 74,
      generatedAt: new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date()),
      stages: [
        {
          id: "s1",
          name: "Estudo Preliminar & Projeto Executivo",
          status: "COMPLETED",
          completionPercent: 100,
        },
        {
          id: "s2",
          name: "Demolição, Decapagem e Descarte de Entulho",
          status: "COMPLETED",
          completionPercent: 100,
        },
        {
          id: "s3",
          name: "Instalações Hidráulicas, Gás e Drenos",
          status: "COMPLETED",
          completionPercent: 100,
        },
        {
          id: "s4",
          name: "Infraestrutura Elétrica, Automação e Dutos VRF",
          status: "COMPLETED",
          completionPercent: 100,
        },
        {
          id: "s5",
          name: "Marcenaria Sob Medida & Painéis Acústicos",
          status: "IN_PROGRESS",
          completionPercent: 45,
        },
        {
          id: "s6",
          name: "Pintura, Iluminação e Acabamentos Finos",
          status: "PLANNING",
          completionPercent: 0,
        },
      ],
      recentUpdates: [
        {
          id: "u1",
          title: "Conclusão das Linhas Frigorígenas e Dutos VRF",
          description:
            "Todas as linhas de cobre e drenos do sistema de climatização foram testados com 400 PSI de nitrogênio. Vedação 100% aprovada sem interferência na alvenaria estrutural.",
          createdAt: "Ontem às 14:30",
          images: [
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80",
          ],
        },
        {
          id: "u2",
          title: "Assentamento das Bancadas de Ilha em Quartzo",
          description:
            "Cortes em meia-esquadria de 45° executados com perfeição na ilha gourmet. Testes de caimento e impermeabilização concluídos com êxito.",
          createdAt: "Há 3 dias",
          images: [
            "https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=600&q=80",
          ],
        },
      ],
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pdfBuffer = await renderToBuffer(
      React.createElement(ExecutiveReportDocument, { data: reportData }) as any
    );

    return new NextResponse(pdfBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="relatorio-executivo-obrasync-demo.pdf"',
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao gerar PDF de demonstração.");
  }
}
