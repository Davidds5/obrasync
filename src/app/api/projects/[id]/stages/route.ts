import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";
import { STAGE_STATUS, USER_ROLES } from "@/types";
import { checkRateLimit } from "@/lib/rate-limit";
import { handleApiError, validateBody } from "@/lib/api-response";
import { createStageSchema, updateStageSchema } from "@/lib/validations";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/projects/[id]/stages - Adiciona uma nova etapa customizada na obra
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    // 🛡️ Limite de 30 operações de etapas por minuto por IP
    const rate = await checkRateLimit(req, { limit: 30, windowMs: 60 * 1000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Muitas requisições em pouco tempo. Por favor, aguarde 1 minuto." },
        { status: 429 }
      );
    }

    const { id: projectId } = await params;
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId, tenantId: context.tenant.id },
      include: { stages: true },
    });

    if (!project) {
      return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    const validation = validateBody(createStageSchema, rawBody);
    if (!validation.success) {
      return validation.errorResponse;
    }

    const { name, weight, dateExpectedStart, dateExpectedEnd } = validation.data;

    const nextOrder = project.stages.length + 1;

    const stage = await prisma.stage.create({
      data: {
        projectId,
        name,
        weight,
        order: nextOrder,
        status: STAGE_STATUS.NOT_STARTED,
        completionPercent: 0,
        dateExpectedStart: dateExpectedStart ? new Date(dateExpectedStart) : null,
        dateExpectedEnd: dateExpectedEnd ? new Date(dateExpectedEnd) : null,
      },
    });

    return NextResponse.json({ success: true, stage });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao criar etapa.");
  }
}

// PATCH /api/projects/[id]/stages - Atualiza o status/percentual/dados de uma etapa existente
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id: projectId } = await params;
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId, tenantId: context.tenant.id },
    });

    if (!project) {
      return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    const validation = validateBody(updateStageSchema, rawBody);
    if (!validation.success) {
      return validation.errorResponse;
    }

    const { stageId, status, completionPercent, name, weight, dateExpectedEnd } = validation.data;

    const existingStage = await prisma.stage.findFirst({
      where: { id: stageId, projectId },
    });

    if (!existingStage) {
      return NextResponse.json({ error: "Etapa não encontrada." }, { status: 404 });
    }

    const statusChanged = status && status !== existingStage.status;

    let newCompletionPercent = completionPercent !== undefined ? completionPercent : existingStage.completionPercent;
    if (status === STAGE_STATUS.COMPLETED) {
      newCompletionPercent = 100;
    } else if (status === STAGE_STATUS.NOT_STARTED) {
      newCompletionPercent = 0;
    }

    const updatedStage = await prisma.stage.update({
      where: { id: stageId },
      data: {
        ...(name && { name }),
        ...(weight !== undefined && { weight }),
        ...(status && { status }),
        completionPercent: newCompletionPercent,
        ...(dateExpectedEnd !== undefined && {
          dateExpectedEnd: dateExpectedEnd ? new Date(dateExpectedEnd) : null,
        }),
      },
    });

    // Gatilho do diário quando o status muda
    if (statusChanged) {
      let statusLabel = "";
      let emoji = "📋";
      if (status === STAGE_STATUS.COMPLETED) {
        statusLabel = "concluída";
        emoji = "✅";
      } else if (status === STAGE_STATUS.IN_PROGRESS) {
        statusLabel = "iniciada";
        emoji = "🚀";
      } else if (status === STAGE_STATUS.DELAYED) {
        statusLabel = "marcada como atrasada";
        emoji = "⚠️";
      } else {
        statusLabel = "redefinida";
        emoji = "🔄";
      }

      await prisma.projectUpdate.create({
        data: {
          projectId,
          stageId: updatedStage.id,
          authorId: context.user.userId,
          title: `${emoji} Etapa "${updatedStage.name}" ${statusLabel}`,
          description: `A etapa "${updatedStage.name}" teve seu status alterado para ${statusLabel} (${newCompletionPercent}% concluído).`,
          visibleToClient: true,
          isSystemEvent: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      stage: updatedStage,
      statusChanged,
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao atualizar etapa.");
  }
}

// DELETE /api/projects/[id]/stages - Remove uma etapa específica da obra com isolamento estrito
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { id: projectId } = await params;
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // 🛡️ VULN-02: Apenas OWNER ou SUPER_ADMIN podem excluir etapas da obra
    if (context.user.role !== USER_ROLES.OWNER && context.user.role !== USER_ROLES.SUPER_ADMIN) {
      return NextResponse.json(
        { error: "Apenas proprietários do escritório (OWNER) podem excluir etapas da obra." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const stageId = searchParams.get("stageId");

    if (!stageId) {
      return NextResponse.json({ error: "ID da etapa é obrigatório." }, { status: 400 });
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId, tenantId: context.tenant.id },
      select: { id: true },
    });

    if (!project) {
      return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
    }

    const result = await prisma.stage.deleteMany({
      where: {
        id: stageId,
        projectId: project.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Etapa não encontrada ou não pertence a esta obra." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "Etapa removida com sucesso." });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao excluir etapa.");
  }
}
