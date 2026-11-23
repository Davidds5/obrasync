import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { handleApiError, validateBody } from "@/lib/api-response";
import { adminBannerSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/banner
 * 📢 Retorna o banner ativo atual ou o histórico recente para o Super Admin.
 */
export async function GET() {
  const admin = await requireSuperAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Acesso proibido. Esta rota é restrita a Super Administradores." },
      { status: 403 }
    );
  }

  const activeBanner = await prismaAdmin.platformBanner.findFirst({
    where: { active: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    success: true,
    banner: activeBanner || null,
  });
}

/**
 * POST /api/admin/banner
 * 📢 Cria ou substitui o banner global de aviso ativo.
 * Desativa banners anteriores e publica o novo.
 */
export async function POST(req: NextRequest) {
  try {
    const admin = await requireSuperAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Acesso proibido. Esta rota é restrita a Super Administradores." },
        { status: 403 }
      );
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    const validation = validateBody(adminBannerSchema, rawBody);
    if (!validation.success) {
      return validation.errorResponse;
    }

    const { message, type } = validation.data;

    // Desativa todos os banners anteriores
    await prismaAdmin.platformBanner.updateMany({
      where: { active: true },
      data: { active: false },
    });

    // Cria o novo banner ativo
    const newBanner = await prismaAdmin.platformBanner.create({
      data: {
        message,
        type,
        active: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Banner global publicado com sucesso para todos os usuários da plataforma!",
      banner: newBanner,
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao publicar banner de aviso.");
  }
}

/**
 * DELETE /api/admin/banner
 * 📢 Desativa imediatamente qualquer banner global ativo.
 */
export async function DELETE() {
  try {
    const admin = await requireSuperAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Acesso proibido. Esta rota é restrita a Super Administradores." },
        { status: 403 }
      );
    }

    await prismaAdmin.platformBanner.updateMany({
      where: { active: true },
      data: { active: false },
    });

    return NextResponse.json({
      success: true,
      message: "Banner global desativado com sucesso.",
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao desativar banner.");
  }
}
