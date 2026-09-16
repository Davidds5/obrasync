import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";
import { calculateWeightedProgress } from "@/lib/progress";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/projects/[id] - Detalhes completos da obra
export async function GET(req: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const context = await getTenantContext();
  if (!context) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const project = await prisma.project.findFirst({
    where: {
      id,
      tenantId: context.tenant.id, // Isolamento de Tenant estrito
    },
    include: {
      stages: {
        orderBy: { order: "asc" },
      },
      updates: {
        orderBy: { createdAt: "desc" },
        include: {
          author: { select: { name: true } },
          stage: { select: { name: true } },
        },
      },
      documents: {
        orderBy: { createdAt: "desc" },
      },
      invites: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
  }

  const progress = calculateWeightedProgress(project.stages);

  const formattedUpdates = project.updates.map((up) => {
    let images: string[] = [];
    try {
      images = JSON.parse(up.imagesJson);
    } catch {
      images = [];
    }
    return { ...up, images };
  });

  return NextResponse.json({
    project: {
      ...project,
      updates: formattedUpdates,
      progress,
    },
  });
}

// PATCH /api/projects/[id] - Atualiza dados gerais da obra
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const { id } = await params;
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
      status,
      coverImageUrl,
      portalPin,
      magicTokenExpiresAt,
    } = body;

    const existing = await prisma.project.findFirst({
      where: { id, tenantId: context.tenant.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
    }

    // 🛡️ Ação Especial: Regeneração Segura de Magic Link do Cliente
    if (body.action === "regenerate_token") {
      const newMagicToken = crypto.randomUUID();
      const updatedProject = await prisma.project.update({
        where: { id },
        data: { magicToken: newMagicToken },
        select: { id: true, name: true, magicToken: true },
      });

      return NextResponse.json({
        success: true,
        message: "Link de acompanhamento regenerado com sucesso!",
        magicToken: updatedProject.magicToken,
      });
    }

    const dataToUpdate: Prisma.ProjectUpdateInput = {
      ...(name && { name }),
      ...(address !== undefined && { address }),
      ...(clientName !== undefined && { clientName }),
      ...(clientEmail !== undefined && { clientEmail }),
      ...(clientPhone !== undefined && { clientPhone }),
      ...(portalPin !== undefined && { portalPin: portalPin ? String(portalPin).trim() : null }),
      ...(magicTokenExpiresAt !== undefined && {
        magicTokenExpiresAt: magicTokenExpiresAt ? new Date(magicTokenExpiresAt) : null,
      }),
      ...(startDateExpected !== undefined && {
        startDateExpected: startDateExpected ? new Date(startDateExpected) : null,
      }),
      ...(endDateExpected !== undefined && {
        endDateExpected: endDateExpected ? new Date(endDateExpected) : null,
      }),
      ...(status && { status }),
      ...(coverImageUrl && { coverImageUrl }),
    };

    const updated = await prisma.project.update({
      where: { id },
      data: dataToUpdate,
      include: {
        stages: { orderBy: { order: "asc" } },
      },
    });

    const progress = calculateWeightedProgress(updated.stages);

    return NextResponse.json({
      success: true,
      message: "Obra atualizada com sucesso.",
      project: {
        ...updated,
        progress,
      },
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    return NextResponse.json({ error: "Erro ao atualizar obra.", details: errMessage }, { status: 500 });
  }
}

// DELETE /api/projects/[id] - Exclusão lógica (Soft Delete) da obra preservando histórico legal
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const context = await getTenantContext();
  if (!context) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const existing = await prisma.project.findFirst({
    where: { id, tenantId: context.tenant.id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
  }

  try {
    await prisma.project.update({
      where: { id: existing.id },
      data: { deletedAt: new Date() },
    });

    return NextResponse.json({
      success: true,
      message: "Obra removida com sucesso (arquivada com segurança).",
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    return NextResponse.json({ error: "Erro ao remover obra.", details: errMessage }, { status: 500 });
  }
}

