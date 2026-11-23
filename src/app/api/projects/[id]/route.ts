import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";
import { calculateWeightedProgress } from "@/lib/progress";
import { handleApiError, validateBody } from "@/lib/api-response";
import { parseImagesJson } from "@/lib/json-parser";
import { updateProjectSchema } from "@/lib/validations";
import { USER_ROLES } from "@/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/projects/[id] - Detalhes completos da obra
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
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
            author: { select: { name: true, email: true } },
            stage: { select: { id: true, name: true } },
          },
        },
        documents: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
    }

    const progress = calculateWeightedProgress(project.stages);

    const updatesFormatted = project.updates.map((up) => ({
      ...up,
      images: parseImagesJson(up.imagesJson),
    }));

    return NextResponse.json({
      project: {
        ...project,
        progress,
        updates: updatesFormatted,
      },
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao carregar detalhes da obra.");
  }
}

// PATCH /api/projects/[id] - Atualiza dados gerais da obra
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // 🛡️ VULN-02: Apenas OWNER ou SUPER_ADMIN podem alterar configurações/metadados da obra
    if (context.user.role !== USER_ROLES.OWNER && context.user.role !== USER_ROLES.SUPER_ADMIN) {
      return NextResponse.json(
        { error: "Apenas proprietários do escritório (OWNER) podem alterar configurações da obra." },
        { status: 403 }
      );
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    // 🛡️ Ação Especial: Regeneração Segura de Magic Link do Cliente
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

    const validation = validateBody(updateProjectSchema, rawBody);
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
      status,
      coverImageUrl,
      portalPin,
      magicTokenExpiresAt,
    } = validation.data;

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
      ...(coverImageUrl !== undefined && { coverImageUrl: coverImageUrl || null }),
    };

    const updated = await prisma.project.update({
      where: { id },
      data: dataToUpdate,
      include: {
        stages: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Obra atualizada com sucesso!",
      project: updated,
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao atualizar dados da obra.");
  }
}

// DELETE /api/projects/[id] - Soft Delete de obra (preserva dados para auditoria)
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // 🛡️ VULN-02: Apenas OWNER ou SUPER_ADMIN podem excluir obras
    if (context.user.role !== USER_ROLES.OWNER && context.user.role !== USER_ROLES.SUPER_ADMIN) {
      return NextResponse.json(
        { error: "Apenas o proprietário do escritório (OWNER) ou administrador pode excluir obras." },
        { status: 403 }
      );
    }

    const existing = await prisma.project.findFirst({
      where: { id, tenantId: context.tenant.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Obra não encontrada." }, { status: 404 });
    }

    // 🛡️ Soft Delete: Marca deletedAt em vez de destruir dados de forma irrevogável
    await prisma.project.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: "PAUSED",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Obra arquivada com sucesso.",
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao remover obra.");
  }
}
