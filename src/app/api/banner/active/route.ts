import { NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * GET /api/banner/active
 * 📢 ROTA PÚBLICA / COMPARTILHADA:
 * Esta é a ÚNICA rota relacionada a avisos globais que pode ser consumida por usuários de
 * qualquer papel (arquiteta, cliente ou visitante autenticado) para renderizar o banner no topo da aplicação.
 * Retorna o banner ativo atual (ou null caso não haja nenhum).
 */
export async function GET() {
  try {
    const activeBanner = await prismaAdmin.platformBanner.findFirst({
      where: { active: true },
      select: {
        id: true,
        message: true,
        type: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      banner: activeBanner || null,
    });
  } catch (error: unknown) {
    console.error("[GetActiveBanner] Erro ao buscar banner ativo:", error);
    return NextResponse.json({ banner: null });
  }
}
