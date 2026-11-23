import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { handleApiError, validateBody } from "@/lib/api-response";
import { parseImagesJson } from "@/lib/json-parser";
import { sendClientNewUpdateNotification } from "@/lib/email";
import { createProjectUpdateSchema } from "@/lib/validations";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/projects/[id]/updates - Lista atualizações do diário de obra com paginação
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id: projectId } = await params;
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
    const skip = (page - 1) * limit;

    const [totalCount, updates] = await Promise.all([
      prisma.projectUpdate.count({
        where: {
          projectId,
          project: { tenantId: context.tenant.id },
        },
      }),
      prisma.projectUpdate.findMany({
        where: {
          projectId,
          project: { tenantId: context.tenant.id },
        },
        include: {
          author: { select: { name: true, email: true } },
          stage: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
    ]);

    const parsedUpdates = updates.map((up) => ({
      ...up,
      images: parseImagesJson(up.imagesJson),
    }));

    return NextResponse.json({
      updates: parsedUpdates,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
        hasMore: skip + updates.length < totalCount,
      },
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao listar atualizações da obra.");
  }
}

// POST /api/projects/[id]/updates - Adiciona nova atualização ao diário de obra
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    // 🛡️ Limite de 30 publicações no diário por minuto por IP
    const rate = await checkRateLimit(req, { limit: 30, windowMs: 60 * 1000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Limite de publicações no diário excedido. Por favor, aguarde 1 minuto." },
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
    });

    if (!project) {
      return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    const validation = validateBody(createProjectUpdateSchema, rawBody);
    if (!validation.success) {
      return validation.errorResponse;
    }

    const { title, description, stageId, images, photos, visibleToClient } = validation.data;

    const photosList = Array.isArray(images) && images.length > 0 ? images : Array.isArray(photos) ? photos : [];
    const imagesJson = JSON.stringify(photosList);

    const update = await prisma.projectUpdate.create({
      data: {
        projectId,
        stageId: stageId || null,
        authorId: context.user.userId,
        title,
        description,
        imagesJson,
        visibleToClient: visibleToClient !== undefined ? visibleToClient : true,
      },
      include: {
        author: { select: { name: true } },
        stage: { select: { name: true } },
      },
    });

    // 📲 Disparo assíncrono de notificação por e-mail para o cliente final
    if (project.clientEmail && update.visibleToClient) {
      sendClientNewUpdateNotification({
        tenantName: context.tenant.name,
        projectName: project.name,
        clientName: project.clientName || "Cliente",
        clientEmail: project.clientEmail,
        magicToken: project.magicToken,
        updateTitle: update.title,
        updateDescription: update.description,
        images: photosList,
      }).catch((err) => {
        console.error("[UpdateNotification] Erro no disparo:", err);
      });
    }

    return NextResponse.json({
      success: true,
      update: {
        ...update,
        images: photosList,
      },
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao cadastrar atualização.");
  }
}

// PATCH /api/projects/[id]/updates - Edita um relato existente
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id: projectId } = await params;
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const body = await req.json();
    const { updateId, title, description, stageId, images, visibleToClient } = body;

    if (!updateId) {
      return NextResponse.json({ error: "ID do relato não fornecido." }, { status: 400 });
    }

    // Garante que o relato pertence à obra e ao tenant autenticado
    const existingUpdate = await prisma.projectUpdate.findFirst({
      where: {
        id: updateId,
        projectId,
        project: { tenantId: context.tenant.id },
      },
    });

    if (!existingUpdate) {
      return NextResponse.json({ error: "Relato não encontrado ou sem permissão." }, { status: 404 });
    }

    const dataToUpdate: Prisma.ProjectUpdateUpdateInput = {};
    if (title !== undefined) dataToUpdate.title = title;
    if (description !== undefined) dataToUpdate.description = description;
    if (stageId !== undefined) {
      dataToUpdate.stage = stageId ? { connect: { id: stageId } } : { disconnect: true };
    }
    if (images !== undefined && Array.isArray(images)) dataToUpdate.imagesJson = JSON.stringify(images);
    if (visibleToClient !== undefined) dataToUpdate.visibleToClient = visibleToClient;

    const updated = await prisma.projectUpdate.update({
      where: { id: updateId },
      data: dataToUpdate,
      include: {
        author: { select: { name: true } },
        stage: { select: { name: true } },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Relato atualizado com sucesso!",
      update: {
        ...updated,
        images: parseImagesJson(updated.imagesJson),
      },
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao editar relato.");
  }
}

// DELETE /api/projects/[id]/updates?updateId=xxx - Exclui um relato do diário
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { id: projectId } = await params;
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const updateId = searchParams.get("updateId");

    if (!updateId) {
      return NextResponse.json({ error: "ID do relato não fornecido." }, { status: 400 });
    }

    const existingUpdate = await prisma.projectUpdate.findFirst({
      where: {
        id: updateId,
        projectId,
        project: { tenantId: context.tenant.id },
      },
    });

    if (!existingUpdate) {
      return NextResponse.json({ error: "Relato não encontrado ou sem permissão." }, { status: 404 });
    }

    await prisma.projectUpdate.delete({
      where: { id: updateId },
    });

    return NextResponse.json({
      success: true,
      message: "Relato excluído com sucesso!",
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao excluir relato.");
  }
}
