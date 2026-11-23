import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { handleApiError, validateBody } from "@/lib/api-response";
import { createDocumentSchema } from "@/lib/validations";
import { USER_ROLES } from "@/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/projects/[id]/documents - Lista documentos da obra
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id: projectId } = await params;
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const documents = await prisma.document.findMany({
      where: {
        projectId,
        project: { tenantId: context.tenant.id },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ documents });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao listar documentos da obra.");
  }
}

// POST /api/projects/[id]/documents - Adiciona novo documento/anexo
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    // 🛡️ Limite de 25 uploads/anexos de documentos por minuto por IP
    const rate = await checkRateLimit(req, { limit: 25, windowMs: 60 * 1000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Limite de envio de documentos excedido. Por favor, aguarde 1 minuto." },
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

    const validation = validateBody(createDocumentSchema, rawBody);
    if (!validation.success) {
      return validation.errorResponse;
    }

    const { name, type, fileUrl, fileSize } = validation.data;

    const document = await prisma.document.create({
      data: {
        projectId,
        name,
        type: type || "OTHER",
        fileUrl,
        fileSize: fileSize || null,
      },
    });

    // Registra notificação no diário de obra
    await prisma.projectUpdate.create({
      data: {
        projectId,
        authorId: context.user.userId,
        title: `📎 Novo documento: ${name}`,
        description: `O arquivo "${name}" (${type || "Geral"}) foi disponibilizado para consulta.`,
        visibleToClient: true,
        isSystemEvent: true,
      },
    });

    return NextResponse.json({ success: true, document });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao anexar documento.");
  }
}

// DELETE /api/projects/[id]/documents?documentId=xxx - Exclui anexo e remove asset do Cloudinary (LGPD Art. 18)
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { id: projectId } = await params;
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // 🛡️ VULN-02: Apenas OWNER ou SUPER_ADMIN podem excluir documentos
    if (context.user.role !== USER_ROLES.OWNER && context.user.role !== USER_ROLES.SUPER_ADMIN) {
      return NextResponse.json(
        { error: "Apenas proprietários do escritório (OWNER) podem excluir documentos." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const documentId = searchParams.get("documentId");

    if (!documentId) {
      return NextResponse.json({ error: "ID do documento não informado." }, { status: 400 });
    }

    const document = await prisma.document.findFirst({
      where: {
        id: documentId,
        projectId,
        project: { tenantId: context.tenant.id },
      },
    });

    if (!document) {
      return NextResponse.json(
        { error: "Documento não encontrado ou sem permissão." },
        { status: 404 }
      );
    }

    // 1. Deletar asset da nuvem (Cloudinary)
    if (document.fileUrl) {
      await deleteCloudinaryAsset(document.fileUrl, "raw").catch(() => {});
      await deleteCloudinaryAsset(document.fileUrl, "image").catch(() => {});
    }

    // 2. Deletar registro do banco
    await prisma.document.deleteMany({
      where: { id: documentId, projectId },
    });

    return NextResponse.json({
      success: true,
      message: "Documento e arquivo na nuvem excluídos com sucesso.",
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao excluir documento.");
  }
}
