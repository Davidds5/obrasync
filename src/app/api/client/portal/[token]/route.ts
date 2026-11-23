import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma, { prismaAdmin } from "@/lib/prisma";
import { calculateWeightedProgress } from "@/lib/progress";
import { checkRateLimit, getTrustedClientIp } from "@/lib/rate-limit";
import { logPlatformAccess } from "@/lib/logger";
import { sanitizeClientName, sanitizePublicAddress } from "@/lib/privacy";
import { parseImagesJson } from "@/lib/json-parser";
import { handleApiError } from "@/lib/api-response";

interface RouteParams {
  params: Promise<{ token: string }>;
}

// GET /api/client/portal/[token] - Acesso sem atrito do cliente final via Magic Link / Token
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    // Limite global de 60 requisições por minuto por IP para visualização do cliente (segurança contra scraping/DDoS)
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

  // Buscar obra correspondente pelo magicToken (suporte nativo ao alias "demo" para prévia do portal)
  const isDemoAlias = token === "demo";
  const projectInclude = {
    tenant: {
      select: {
        name: true,
        slug: true,
        brandColor: true,
        logoUrl: true,
        status: true,
        trialEndsAt: true,
        pastDueSince: true,
      },
    },
    stages: {
      orderBy: { order: "asc" as const },
    },
    documents: {
      orderBy: { createdAt: "desc" as const },
    },
  };

  let project = null;
  if (isDemoAlias) {
    // Tenta resolver obra demo pelos tokens conhecidos de demonstração
    project = await prisma.project.findFirst({
      where: { magicToken: "a12aa6c6-0292-42c9-8af6-8f737f59ea6e" },
      include: projectInclude,
    });
    if (!project) {
      project = await prisma.project.findFirst({
        where: { magicToken: "jardins-340-token-demo" },
        include: projectInclude,
      });
    }
    if (!project) {
      project = await prisma.project.findFirst({
        where: { magicToken: "demo" },
        include: projectInclude,
      });
    }
  } else {
    project = await prisma.project.findUnique({
      where: { magicToken: token },
      include: projectInclude,
    });
  }

  if (!project) {
    return NextResponse.json({ error: "Obra não encontrada ou link expirado." }, { status: 404 });
  }

  // 🛡️ Validação de Expiração Temporal do Magic Link (demo nunca expira)
  if (!isDemoAlias && project.magicTokenExpiresAt && new Date(project.magicTokenExpiresAt) < new Date()) {
    return NextResponse.json(
      { error: "Este link de acompanhamento expirou. Solicite um novo link atualizado à arquiteta." },
      { status: 403 }
    );
  }

  // 🛡️ Validação de PIN de Proteção do Portal (se configurado pela arquiteta; demo é público)
  if (project.portalPin && !isDemoAlias) {
    const providedPin = req.headers.get("x-portal-pin") || searchParams.get("pin");
    if (!providedPin) {
      return NextResponse.json(
        {
          error: "PIN de acesso não fornecido.",
          requiresPin: true,
          projectName: project.name,
          tenantName: project.tenant?.name,
        },
        { status: 401 }
      );
    }

    // 🛡️ VULN-01: Teto global por token (obra): se houver mais de 15 tentativas em 10 min no total da obra,
    // bloqueia validação de PIN para toda a obra por 15 minutos (mitigação contra botnets e ataques distribuídos)
    const globalPinRate = await checkRateLimit(req, {
      limit: 15,
      windowMs: 10 * 60 * 1000,
      key: `pin_global_attempt:${token}`,
    });

    if (!globalPinRate.allowed) {
      return NextResponse.json(
        {
          error: "O acesso a esta obra foi temporariamente bloqueado por excesso de tentativas de PIN. Por segurança, aguarde alguns minutos.",
          requiresPin: true,
          projectName: project.name,
          tenantName: project.tenant?.name,
        },
        { status: 429 }
      );
    }

    // Rate limit específico por IP confiável + token nas tentativas de PIN (máx. 5 por 10 min)
    const clientIp = getTrustedClientIp(req);
    const pinRateKey = `pin_attempt:${token}:${clientIp}`;

    const pinRate = await checkRateLimit(req, {
      limit: 5,
      windowMs: 10 * 60 * 1000, // 10 minutos
      key: pinRateKey,
    });

    if (!pinRate.allowed) {
      return NextResponse.json(
        {
          error: "Limite de tentativas de PIN excedido (máx. 5 tentativas por 10 min). Por segurança, aguarde antes de tentar novamente.",
          requiresPin: true,
          projectName: project.name,
          tenantName: project.tenant?.name,
        },
        { status: 429 }
      );
    }

    const trimmedProvided = providedPin.trim();
    const storedPin = project.portalPin.trim();
    const isBcrypt = storedPin.startsWith("$2a$") || storedPin.startsWith("$2b$") || storedPin.startsWith("$2y$");

    let isPinValid = false;
    if (isBcrypt) {
      isPinValid = await bcrypt.compare(trimmedProvided, storedPin);
    } else {
      // Suporte a texto puro legado com auto-upgrade transparente para hash bcrypt
      isPinValid = trimmedProvided === storedPin;
      if (isPinValid) {
        try {
          const hashed = await bcrypt.hash(trimmedProvided, 10);
          await prismaAdmin.project.update({
            where: { id: project.id },
            data: { portalPin: hashed },
          });
        } catch (upgradeErr) {
          console.warn("[Portal PIN] Erro ao realizar auto-upgrade para bcrypt:", upgradeErr);
        }
      }
    }

    if (!isPinValid) {
      return NextResponse.json(
        {
          error: "PIN de acesso incorreto.",
          requiresPin: true,
          projectName: project.name,
          tenantName: project.tenant?.name,
        },
        { status: 401 }
      );
    }
  }

  // 🛡️ Validação de Status do Tenant no Portal do Cliente (demo de demonstração pública é sempre visível)
  if (project.tenant && !isDemoAlias) {
    if (project.tenant.status === "BLOCKED") {
      return NextResponse.json(
        { error: "O portal deste projeto está temporariamente suspenso pela administração." },
        { status: 403 }
      );
    }

    // 🛡️ Tratamento de PAST_DUE com tolerância de 7 dias
    if (project.tenant.status === "PAST_DUE") {
      const pastDueSince = project.tenant.pastDueSince ? new Date(project.tenant.pastDueSince) : new Date();
      const gracePeriodMs = 7 * 24 * 60 * 60 * 1000;
      if (Date.now() - pastDueSince.getTime() > gracePeriodMs) {
        return NextResponse.json(
          { error: "O portal deste projeto está temporariamente suspenso por encerramento da assinatura do escritório." },
          { status: 403 }
        );
      }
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

  // Formatar atualizações com JSON parse seguro e rápido das imagens
  const updatesFormatted = updates.map((up) => ({
    id: up.id,
    title: up.title,
    description: up.description,
    images: parseImagesJson(up.imagesJson),
    createdAt: up.createdAt,
    stage: up.stage?.name || null,
    isSystemEvent: up.isSystemEvent,
  }));

  // Sanitização de Dados Pessoais (LGPD Art. 6 e 18)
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

  // ⚡ Cache de Borda Inteligente (Edge / CDN Caching com SWR)
  if (project.portalPin) {
    response.headers.set("Cache-Control", "private, no-cache, no-store, must-revalidate");
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");
  } else {
    response.headers.set(
      "Cache-Control",
      "public, s-maxage=30, stale-while-revalidate=120, max-age=10"
    );
    response.headers.set(
      "CDN-Cache-Control",
      "public, s-maxage=30, stale-while-revalidate=120"
    );
    response.headers.set("Vary", "Accept-Encoding, x-portal-pin");
  }

  return response;
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao carregar dados do portal do cliente.");
  }
}
