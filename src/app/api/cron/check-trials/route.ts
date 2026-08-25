import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/check-trials
 * ⏰ Cron job de execução diária (compatível com Vercel Cron / Render Cron / GitHub Actions).
 * Identifica tenants em status TRIAL com data trialEndsAt ultrapassada e altera para EXPIRED.
 * Protegido opcionalmente por CRON_SECRET nos headers.
 */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Acesso não autorizado ao cron." }, { status: 401 });
  }

  try {
    const now = new Date();

    const expiredTenants = await prismaAdmin.tenant.updateMany({
      where: {
        status: "TRIAL",
        trialEndsAt: {
          lt: now,
        },
      },
      data: {
        status: "EXPIRED",
      },
    });

    return NextResponse.json({
      success: true,
      message: `Rotina concluída. ${expiredTenants.count} escritório(s) com trial vencido foram alterados para EXPIRED.`,
      expiredCount: expiredTenants.count,
      executedAt: now.toISOString(),
    });
  } catch (error: any) {
    console.error("[CronTrialCheck] Erro ao expirar trials:", error);
    return NextResponse.json(
      { error: "Erro ao executar rotina de expiração de trials.", details: error.message },
      { status: 500 }
    );
  }
}
