import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";
import { calculateWeightedProgress, getDefaultStages } from "@/lib/progress";
import { checkRateLimit } from "@/lib/rate-limit";
import { handleApiError, validateBody } from "@/lib/api-response";
import { createProjectSchema } from "@/lib/validations";
import { USER_ROLES } from "@/types";

interface StageInput {
  name: string;
  order?: number;
  weight?: number;
  status?: string;
  completionPercent?: number;
  dateExpectedStart?: string | Date | null;
  dateExpectedEnd?: string | Date | null;
}

// GET /api/projects - Lista todas as obras do tenant autenticado com cálculo de progresso
export async function GET() {
  try {
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const projects = await prisma.project.findMany({
      where: { tenantId: context.tenant.id },
      include: {
        stages: {
          orderBy: { order: "asc" },
        },
        updates: {
          orderBy: { createdAt: "desc" },
          take: 3,
        },
        _count: {
          select: { updates: true, documents: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    const formattedProjects = projects.map((project) => {
      const progress = calculateWeightedProgress(project.stages);
      return {
        ...project,
        progress,
      };
    });

    return NextResponse.json({
      projects: formattedProjects,
      total: projects.length,
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao carregar lista de obras.");
  }
}

// POST /api/projects - Cria nova obra para o tenant com cálculo de cronograma automático
export async function POST(req: NextRequest) {
  try {
    // Limite de 20 criações por minuto por IP para proteção de abuse
    const rate = await checkRateLimit(req, { limit: 20, windowMs: 60 * 1000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Limite de criação excedido. Aguarde alguns instantes." },
        { status: 429 }
      );
    }

    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // 🛡️ VULN-02: Apenas OWNER ou SUPER_ADMIN podem cadastrar novas obras
    if (context.user.role !== USER_ROLES.OWNER && context.user.role !== USER_ROLES.SUPER_ADMIN) {
      return NextResponse.json(
        { error: "Apenas proprietários do escritório (OWNER) podem cadastrar novas obras." },
        { status: 403 }
      );
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    const validation = validateBody(createProjectSchema, rawBody);
    if (!validation.success) {
      return validation.errorResponse;
    }

    const {
      name,
      address,
      clientName,
      clientEmail,
      clientPhone,
      startDateExpected,
      endDateExpected,
      coverImageUrl,
      portalPin,
      stages: customStages,
    } = validation.data;

    // Validação de Plano Free: limite de 1 obra ativa
    if (context.tenant.plan === "FREE") {
      const activeCount = await prisma.project.count({
        where: {
          tenantId: context.tenant.id,
          status: { in: ["PLANNING", "IN_PROGRESS"] },
        },
      });

      if (activeCount >= 1) {
        return NextResponse.json(
          {
            error:
              "O plano Gratuito permite apenas 1 obra ativa simultânea. Faça upgrade para o Plano Pro para gerenciar obras ilimitadas.",
            limitReached: true,
          },
          { status: 403 }
        );
      }
    }

    const start = startDateExpected ? new Date(startDateExpected) : new Date();
    const end = endDateExpected
      ? new Date(endDateExpected)
      : new Date(start.getTime() + 90 * 24 * 60 * 60 * 1000); // 90 dias padrão

    const totalDays = Math.max(7, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
    const daysPerStage = Math.floor(totalDays / 7);

    const stagesToCreate =
      customStages && Array.isArray(customStages) && customStages.length > 0
        ? customStages
        : getDefaultStages().map((stage, idx) => {
            const stageStart = new Date(start.getTime() + idx * daysPerStage * 24 * 60 * 60 * 1000);
            const stageEnd =
              idx === 6
                ? end
                : new Date(stageStart.getTime() + (daysPerStage - 1) * 24 * 60 * 60 * 1000);

            return {
              ...stage,
              dateExpectedStart: stageStart,
              dateExpectedEnd: stageEnd,
            };
          });

    const hashedPin = portalPin ? await bcrypt.hash(portalPin.trim(), 10) : null;

    const project = await prisma.project.create({
      data: {
        tenantId: context.tenant.id,
        name,
        address,
        clientName,
        clientEmail,
        clientPhone,
        startDateExpected: start,
        endDateExpected: end,
        portalPin: hashedPin,
        coverImageUrl: coverImageUrl || null,
        stages: {
          create: stagesToCreate.map((stage: StageInput, index: number) => ({
            name: stage.name,
            order: stage.order ?? index + 1,
            weight: stage.weight ?? 1,
            status: stage.status ?? "NOT_STARTED",
            completionPercent: stage.completionPercent ?? 0,
            dateExpectedStart: stage.dateExpectedStart ? new Date(stage.dateExpectedStart) : null,
            dateExpectedEnd: stage.dateExpectedEnd ? new Date(stage.dateExpectedEnd) : null,
          })),
        },
        updates: {
          create: {
            title: "🎉 Obra iniciada no sistema",
            description: `O projeto "${name}" foi cadastrado e o cronograma foi estruturado.`,
            visibleToClient: true,
            isSystemEvent: true,
            authorId: context.user.userId,
          },
        },
      },
      include: {
        stages: true,
      },
    });

    const progress = calculateWeightedProgress(project.stages);

    return NextResponse.json({
      success: true,
      message: "Obra criada com sucesso!",
      project: {
        ...project,
        progress,
      },
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao processar criação da obra.");
  }
}
