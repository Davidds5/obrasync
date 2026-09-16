import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";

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
  const admin = await requireSuperAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Acesso proibido. Esta rota é restrita a Super Administradores." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const { message, type } = body;

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: "A mensagem do aviso é obrigatória." },
        { status: 400 }
      );
    }

    const bannerType = ["INFO", "AVISO", "URGENTE"].includes(type) ? type : "INFO";

    // Desativa todos os banners anteriores
    await prismaAdmin.platformBanner.updateMany({
      where: { active: true },
      data: { active: false },
    });

    // Cria o novo banner ativo
    const newBanner = await prismaAdmin.platformBanner.create({
      data: {
        message: message.trim(),
        type: bannerType,
        active: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Banner global publicado com sucesso para todos os usuários da plataforma!",
      banner: newBanner,
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("[CreateBanner] Erro ao publicar banner:", error);
    return NextResponse.json(
      { error: "Erro ao publicar banner de aviso.", details: errMessage },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/banner
 * 📢 Desativa imediatamente qualquer banner global ativo.
 */
export async function DELETE() {
  const admin = await requireSuperAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Acesso proibido. Esta rota é restrita a Super Administradores." },
      { status: 403 }
    );
  }

  try {
    await prismaAdmin.platformBanner.updateMany({
      where: { active: true },
      data: { active: false },
    });

    return NextResponse.json({
      success: true,
      message: "Banner global desativado com sucesso.",
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("[DeleteBanner] Erro ao desativar banner:", error);
    return NextResponse.json(
      { error: "Erro ao desativar banner.", details: errMessage },
      { status: 500 }
    );
  }
}
