import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";
import { sendTenantStatusEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/check-trials
 * ⏰ Cron job de execução diária (Render Cron / GitHub Actions / Vercel Cron).
 * 1. Alerta D-5 (faltam 5 dias para expirar).
 * 2. Alerta D-1 (falta 1 dia para expirar).
 * 3. Expiração e corte de trial (marca EXPIRED e avisa por e-mail com link de reativação).
 */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Acesso não autorizado ao cron." }, { status: 401 });
  }

  try {
    const now = new Date();
    const fourDaysAhead = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);
    const fiveDaysAhead = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);

    const zeroDaysAhead = now;
    const oneDayAhead = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // 1. Régua D-5: Trials que vencem em 5 dias
    const d5Tenants = await prismaAdmin.tenant.findMany({
      where: {
        status: "TRIAL",
        trialEndsAt: {
          gte: fourDaysAhead,
          lte: fiveDaysAhead,
        },
      },
      include: {
        users: { where: { role: "OWNER" }, select: { email: true, name: true } },
      },
    });

    for (const tenant of d5Tenants) {
      const owner = tenant.users[0];
      if (owner?.email) {
        await sendTenantStatusEmail({
          tenantName: tenant.name,
          recipientEmail: owner.email,
          recipientName: owner.name,
          event: "TRIAL_EXPIRING_SOON",
          extraData: { newTrialEndsAt: tenant.trialEndsAt || undefined },
        });
      }
    }

    // 2. Régua D-1: Trials que vencem amanhã
    const d1Tenants = await prismaAdmin.tenant.findMany({
      where: {
        status: "TRIAL",
        trialEndsAt: {
          gte: zeroDaysAhead,
          lte: oneDayAhead,
        },
      },
      include: {
        users: { where: { role: "OWNER" }, select: { email: true, name: true } },
      },
    });

    for (const tenant of d1Tenants) {
      const owner = tenant.users[0];
      if (owner?.email) {
        await sendTenantStatusEmail({
          tenantName: tenant.name,
          recipientEmail: owner.email,
          recipientName: owner.name,
          event: "TRIAL_EXPIRING_TOMORROW",
          extraData: { newTrialEndsAt: tenant.trialEndsAt || undefined },
        });
      }
    }

    // 3. Expirados hoje: Altera status para EXPIRED e envia e-mail de reativação
    const expiredTenantsList = await prismaAdmin.tenant.findMany({
      where: {
        status: "TRIAL",
        trialEndsAt: {
          lt: now,
        },
      },
      include: {
        users: { where: { role: "OWNER" }, select: { email: true, name: true } },
      },
    });

    if (expiredTenantsList.length > 0) {
      const expiredIds = expiredTenantsList.map((t) => t.id);

      await prismaAdmin.tenant.updateMany({
        where: { id: { in: expiredIds } },
        data: { status: "EXPIRED" },
      });

      for (const tenant of expiredTenantsList) {
        const owner = tenant.users[0];
        if (owner?.email) {
          await sendTenantStatusEmail({
            tenantName: tenant.name,
            recipientEmail: owner.email,
            recipientName: owner.name,
            event: "TRIAL_EXPIRED",
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "Régua de e-mails de trial e expiração processadas com sucesso.",
      stats: {
        d5AlertsSent: d5Tenants.length,
        d1AlertsSent: d1Tenants.length,
        expiredCount: expiredTenantsList.length,
        executedAt: now.toISOString(),
      },
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("[CronTrialCheck] Erro ao processar régua de trials:", error);
    return NextResponse.json(
      { error: "Erro ao executar rotina de expiração e régua de trials.", details: errMessage },
      { status: 500 }
    );
  }
}
