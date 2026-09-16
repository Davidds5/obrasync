import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/projects/[id]/documents - Lista documentos da obra
export async function GET(req: NextRequest, { params }: RouteParams) {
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
}

// POST /api/projects/[id]/documents - Adiciona novo documento/anexo
export async function POST(req: NextRequest, { params }: RouteParams) {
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

  try {
    const body = await req.json();
    const { name, type, fileUrl, fileSize } = body;

    if (!name || !fileUrl) {
      return NextResponse.json(
        { error: "Nome e URL do arquivo são obrigatórios." },
        { status: 400 }
      );
    }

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
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    return NextResponse.json(
      { error: "Erro ao anexar documento.", details: errMessage },
      { status: 500 }
    );
  }
}
