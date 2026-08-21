import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTenantContext } from "@/lib/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/projects/[id]/updates - Lista atualizações do diário de obra com paginação
export async function GET(req: NextRequest, { params }: RouteParams) {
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

  const parsedUpdates = updates.map((up) => {
    let images: string[] = [];
    try {
      images = JSON.parse(up.imagesJson);
    } catch {
      images = [];
    }
    return { ...up, images };
  });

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
}

// POST /api/projects/[id]/updates - Adiciona nova atualização ao diário de obra
export async function POST(req: NextRequest, { params }: RouteParams) {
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
    const { title, description, stageId, images, visibleToClient } = body;

    if (!title || !description) {
      return NextResponse.json(
        { error: "Título e descrição da atualização são obrigatórios." },
        { status: 400 }
      );
    }

    const imagesJson = Array.isArray(images) ? JSON.stringify(images) : "[]";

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

    return NextResponse.json({
      success: true,
      update: {
        ...update,
        images: Array.isArray(images) ? images : [],
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Erro ao cadastrar atualização.", details: error.message },
      { status: 500 }
    );
  }
}
