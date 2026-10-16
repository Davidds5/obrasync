import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";
import { calculateWeightedProgress } from "@/lib/progress";
import { handleApiError } from "@/lib/api-response";
import { parseImagesJson } from "@/lib/json-parser";
import { updateProjectSchema } from "@/lib/validations";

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

  const formattedUpdates = project.updates.map((up) => ({
    ...up,
    images: parseImagesJson(up.imagesJson),
  }));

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
    const rawBody = await req.json();

    // 🛡️ Ação Especial: Regeneração Segura de Magic Link do Cliente (não requer validação dos outros campos)
    if (rawBody.action === "regenerate_token") {
      const existing = await prisma.project.findFirst({
        where: { id, tenantId: context.tenant.id },
      });

      if (!existing) {
        return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
      }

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

    const parseResult = updateProjectSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: parseResult.error.issues[0]?.message || "Dados de atualização inválidos." },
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
      status,
      coverImageUrl,
      portalPin,
    } = parseResult.data;
    const { magicTokenExpiresAt } = rawBody;

    const existing = await prisma.project.findFirst({
      where: { id, tenantId: context.tenant.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
    }

    let hashedPin: string | null | undefined = undefined;
    if (portalPin !== undefined) {
      hashedPin = portalPin ? await bcrypt.hash(String(portalPin).trim(), 10) : null;
    }

    const dataToUpdate: Prisma.ProjectUpdateInput = {
      ...(name && { name }),
      ...(address !== undefined && { address }),
      ...(clientName !== undefined && { clientName }),
      ...(clientEmail !== undefined && { clientEmail }),
      ...(clientPhone !== undefined && { clientPhone }),
      ...(portalPin !== undefined && { portalPin: hashedPin }),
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
    return handleApiError(error, "Erro ao atualizar obra.");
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
    return handleApiError(error, "Erro ao remover obra.");
  }
}

