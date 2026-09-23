import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";
import { calculateWeightedProgress } from "@/lib/progress";
import { parseImagesJson } from "@/lib/json-parser";
import { handleApiError } from "@/lib/api-response";
import { ExecutiveReportDocument, ReportData } from "@/lib/pdf/ExecutiveReportDocument";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const project = await prisma.project.findFirst({
      where: {
        id,
        tenantId: context.tenant.id,
      },
      include: {
        stages: {
          orderBy: { order: "asc" },
        },
        updates: {
          where: { visibleToClient: true },
          orderBy: { createdAt: "desc" },
          take: 6,
        },
        tenant: {
          select: { name: true },
        },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
    }

    const progressResult = calculateWeightedProgress(project.stages);
    const progressPercent = progressResult.percentage;

    const formatDate = (d: Date | null) => {
      if (!d) return null;
      return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date(d));
    };

    const reportData: ReportData = {
      tenantName: project.tenant?.name || "Escritório de Arquitetura",
      projectName: project.name,
      clientName: project.clientName,
      address: project.address,
      status: project.status,
      startDateExpected: formatDate(project.startDateExpected),
      endDateExpected: formatDate(project.endDateExpected),
      progressPercent,
      generatedAt: new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date()),
      stages: project.stages.map((s) => ({
        id: s.id,
        name: s.name,
        status: s.status,
        completionPercent: s.completionPercent,
      })),
      recentUpdates: project.updates.map((u) => ({
        id: u.id,
        title: u.title,
        description: u.description,
        createdAt: formatDate(u.createdAt) || "",
        images: parseImagesJson(u.imagesJson),
      })),
    };

    // Renderiza o PDF como Buffer binário
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pdfBuffer = await renderToBuffer(
      React.createElement(ExecutiveReportDocument, { data: reportData }) as any
    );

    const filename = `relatorio-${project.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}.pdf`;

    return new NextResponse(pdfBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${filename}"`,
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao gerar relatório em PDF.");
  }
}
