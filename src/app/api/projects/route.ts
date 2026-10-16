import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";
import { calculateWeightedProgress, getDefaultStages } from "@/lib/progress";
import { checkRateLimit } from "@/lib/rate-limit";
import { handleApiError } from "@/lib/api-response";

import { createProjectSchema } from "@/lib/validations";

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

  return NextResponse.json({ projects: formattedProjects });
}

// POST /api/projects - Cria uma nova obra com etapas padrão ou customizadas
export async function POST(req: NextRequest) {
  // 🛡️ Limite de 20 criações de obras por minuto por IP
  const rate = await checkRateLimit(req, { limit: 20, windowMs: 60 * 1000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Muitas tentativas de criação de obras. Aguarde 1 minuto antes de tentar novamente." },
      { status: 429 }
    );
  }

  const context = await getTenantContext();
  if (!context) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const parseResult = createProjectSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: parseResult.error.issues[0]?.message || "Dados inválidos." },
        { status: 400 }
      );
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
      stages: customStages,
    } = parseResult.data;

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
        coverImageUrl:
          coverImageUrl ||
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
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
