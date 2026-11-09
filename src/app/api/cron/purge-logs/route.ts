import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prismaAdmin } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * POST /api/cron/purge-logs
 * 🛡️ LGPD: Rota protegida para expurgo automático de logs com mais de 90 dias
 * Protegida via header Authorization: Bearer <CRON_SECRET> com timingSafeEqual.
 */
export async function POST(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    console.error("[CRON PURGE FATAL] CRON_SECRET não configurado.");
    return NextResponse.json({ error: "Serviço de cron não configurado." }, { status: 500 });
  }

  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const token = authHeader.replace("Bearer ", "").trim();
  const tokenBuf = Buffer.from(token);
  const secretBuf = Buffer.from(cronSecret);

  if (tokenBuf.length !== secretBuf.length || !crypto.timingSafeEqual(tokenBuf, secretBuf)) {
    return NextResponse.json({ error: "Token de cron inválido." }, { status: 401 });
  }

  try {
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const purged = await prismaAdmin.accessLog.deleteMany({
      where: {
        createdAt: {
          lt: ninetyDaysAgo,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Logs de acesso com mais de 90 dias expurgados com sucesso.`,
      purgedCount: purged.count,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[CRON PURGE ERROR] Falha ao expurgar logs:", error);
    return NextResponse.json({ error: "Falha interna ao expurgar logs." }, { status: 500 });
  }
}

// Suporte a GET para provedores de cron simples que realizam GET com Authorization header
export async function GET(req: NextRequest) {
  return POST(req);
}

