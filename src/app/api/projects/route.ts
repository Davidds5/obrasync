import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";
import { calculateWeightedProgress, getDefaultStages } from "@/lib/progress";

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
  const context = await getTenantContext();
  if (!context) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = await req.json();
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
    } = body;

    if (!name) {
      return NextResponse.json({ error: "O nome da obra é obrigatório." }, { status: 400 });
    }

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

    const stagesToCreate =
      customStages && Array.isArray(customStages) && customStages.length > 0
        ? customStages
        : getDefaultStages();

    const project = await prisma.project.create({
      data: {
        tenantId: context.tenant.id,
        name,
        address,
        clientName,
        clientEmail,
        clientPhone,
        startDateExpected: startDateExpected ? new Date(startDateExpected) : null,
        endDateExpected: endDateExpected ? new Date(endDateExpected) : null,
        coverImageUrl:
          coverImageUrl ||
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
        stages: {
          create: stagesToCreate.map((stage: any, index: number) => ({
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
  } catch (error: any) {
    console.error("Erro ao criar obra:", error);
    return NextResponse.json(
      { error: "Erro ao processar criação da obra.", details: error.message },
      { status: 500 }
    );
  }
}
