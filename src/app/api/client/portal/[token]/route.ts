import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { calculateWeightedProgress } from "@/lib/progress";
import { checkRateLimit } from "@/lib/rate-limit";
import { logPlatformAccess } from "@/lib/logger";
import { sanitizeClientName, sanitizePublicAddress } from "@/lib/privacy";

interface RouteParams {
  params: Promise<{ token: string }>;
}

// GET /api/client/portal/[token] - Acesso sem atrito do cliente final via Magic Link / Token
export async function GET(req: NextRequest, { params }: RouteParams) {
  // Limite de 60 requisições por minuto por IP para visualização do cliente (segurança contra scraping/DDoS)
  const rate = await checkRateLimit(req, { limit: 60, windowMs: 60 * 1000 });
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

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
  const skip = (page - 1) * limit;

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
          status: true,
          trialEndsAt: true,
        },
      },
      stages: {
        orderBy: { order: "asc" },
      },
      documents: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Obra não encontrada ou link expirado." }, { status: 404 });
  }

  // 🛡️ Validação de Expiração Temporal do Magic Link
  if (project.magicTokenExpiresAt && new Date(project.magicTokenExpiresAt) < new Date()) {
    return NextResponse.json(
      { error: "Este link de acompanhamento expirou. Solicite um novo link atualizado à arquiteta." },
      { status: 403 }
    );
  }

  // 🛡️ Validação de PIN de Proteção do Portal (se configurado pela arquiteta)
  if (project.portalPin) {
    const providedPin = req.headers.get("x-portal-pin") || searchParams.get("pin");
    if (!providedPin || providedPin.trim() !== project.portalPin.trim()) {
      return NextResponse.json(
        {
          error: "PIN de acesso incorreto ou não fornecido.",
          requiresPin: true,
          projectName: project.name,
          tenantName: project.tenant?.name,
        },
        { status: 401 }
      );
    }
  }

  // 🛡️ Validação de Status do Tenant no Portal do Cliente
  if (project.tenant) {
    if (project.tenant.status === "BLOCKED") {
      return NextResponse.json(
        { error: "O portal deste projeto está temporariamente suspenso pela administração." },
        { status: 403 }
      );
    }

    const isExpired =
      project.tenant.status === "EXPIRED" ||
      (project.tenant.status === "TRIAL" &&
        project.tenant.trialEndsAt &&
        new Date(project.tenant.trialEndsAt) < new Date());

    if (isExpired) {
      return NextResponse.json(
        { error: "O período de testes desta plataforma encerrou. O acesso do cliente está temporariamente pausado." },
        { status: 403 }
      );
    }
  }

  // 📊 Registra log de acesso do cliente final
  logPlatformAccess({
    tenantId: project.tenantId,
    role: "CLIENT",
    path: `/acompanhar/${token}`,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0] || null,
    userAgent: req.headers.get("user-agent") || null,
  });

  // Buscar relatos paginados
  const [totalUpdates, updates] = await Promise.all([
    prisma.projectUpdate.count({
      where: {
        projectId: project.id,
        visibleToClient: true,
      },
    }),
    prisma.projectUpdate.findMany({
      where: {
        projectId: project.id,
        visibleToClient: true,
      },
      orderBy: { createdAt: "desc" },
      include: {
        stage: { select: { name: true } },
      },
      skip,
      take: limit,
    }),
  ]);

  // Calcular progresso ponderado
  const progress = calculateWeightedProgress(project.stages);

  // Formatar atualizações com JSON parse das imagens
  const updatesFormatted = updates.map((up) => {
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

  // Sanitização de Dados Pessoais (LGPD Art. 6 e 18):
  // Oculta endereço exato/número residencial e limita ao primeiro nome em links públicos
  const sanitizedClientName = sanitizeClientName(project.clientName);
  const sanitizedAddress = sanitizePublicAddress(project.address);

  const response = NextResponse.json({
    project: {
      name: project.name,
      address: sanitizedAddress,
      clientName: sanitizedClientName,
      startDateExpected: project.startDateExpected,
      endDateExpected: project.endDateExpected,
      startDateReal: project.startDateReal,
      endDateReal: project.endDateReal,
      status: project.status,
      coverImageUrl: project.coverImageUrl,
      tenant: project.tenant,
      progress,
      stages: project.stages.map((st: {
        id: string;
        name: string;
        order: number;
        weight: number;
        status: string;
        completionPercent: number;
        dateExpectedStart: Date | null;
        dateExpectedEnd: Date | null;
      }) => ({
        id: st.id,
        name: st.name,
        order: st.order,
        weight: st.weight,
        status: st.status,
        completionPercent: st.completionPercent,
        dateExpectedStart: st.dateExpectedStart,
        dateExpectedEnd: st.dateExpectedEnd,
        isDelayed:
          st.dateExpectedEnd &&
          new Date(st.dateExpectedEnd) < new Date() &&
          st.status !== "COMPLETED",
      })),
      updates: updatesFormatted,
      documents: project.documents,
      pagination: {
        total: totalUpdates,
        page,
        limit,
        totalPages: Math.ceil(totalUpdates / limit),
        hasMore: skip + updates.length < totalUpdates,
      },
    },
  });

  // 🛡️ Previne cache intermediário e garante privacidade dos dados do cliente
  response.headers.set("Cache-Control", "private, no-cache, no-store, must-revalidate");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");

  return response;
}
