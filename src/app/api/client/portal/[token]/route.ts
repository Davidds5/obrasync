import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { calculateWeightedProgress } from "@/lib/progress";
import { checkRateLimit } from "@/lib/rate-limit";

interface RouteParams {
  params: Promise<{ token: string }>;
}

// GET /api/client/portal/[token] - Acesso sem atrito do cliente final via Magic Link / Token
export async function GET(req: NextRequest, { params }: RouteParams) {
  // Limite de 60 requisições por minuto por IP para visualização do cliente (segurança contra scraping/DDoS)
  const rate = checkRateLimit(req, { limit: 60, windowMs: 60 * 1000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Limite de requisições excedido. Por favor, aguarde alguns instantes." },
      { status: 429 }
    );
  }

  const { token } = await params;

  if (!token) {
    return NextResponse.json({ error: "Token não fornecido." }, { status: 400 });
  }

  // Buscar obra correspondente pelo magicToken
  const project = await prisma.project.findUnique({
    where: { magicToken: token },
    include: {
      tenant: {
        select: {
          name: true,
          slug: true,
          brandColor: true,
          logoUrl: true,
        },
      },
      stages: {
        orderBy: { order: "asc" },
      },
      updates: {
        // REGRA DE NEGÓCIO: Cliente SÓ enxerga atualizações com visibleToClient = true
        where: { visibleToClient: true },
        orderBy: { createdAt: "desc" },
        include: {
          stage: { select: { name: true } },
        },
      },
      documents: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Obra não encontrada ou link expirado." }, { status: 404 });
  }

  // Calcular progresso ponderado
  const progress = calculateWeightedProgress(project.stages);

  // Formatar atualizações com JSON parse das imagens
  const updatesFormatted = project.updates.map((up) => {
    let images: string[] = [];
    try {
      images = JSON.parse(up.imagesJson);
    } catch {
      images = [];
    }
    return {
      id: up.id,
      title: up.title,
      description: up.description,
      images,
      createdAt: up.createdAt,
      stage: up.stage?.name || null,
      isSystemEvent: up.isSystemEvent,
    };
  });

  return NextResponse.json({
    project: {
      name: project.name,
      address: project.address,
      clientName: project.clientName,
      startDateExpected: project.startDateExpected,
      endDateExpected: project.endDateExpected,
      startDateReal: project.startDateReal,
      endDateReal: project.endDateReal,
      status: project.status,
      coverImageUrl: project.coverImageUrl,
      tenant: project.tenant,
      progress,
      stages: project.stages.map((st) => ({
        id: st.id,
        name: st.name,
        order: st.order,
        weight: st.weight,
        status: st.status,
        completionPercent: st.completionPercent,
        dateExpectedEnd: st.dateExpectedEnd,
        isDelayed:
          st.dateExpectedEnd &&
          new Date(st.dateExpectedEnd) < new Date() &&
          st.status !== "COMPLETED",
      })),
      updates: updatesFormatted,
      documents: project.documents,
    },
  });
}
