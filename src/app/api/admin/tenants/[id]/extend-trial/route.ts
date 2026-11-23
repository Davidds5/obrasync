import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { sendTenantStatusEmail } from "@/lib/email";
import { handleApiError, validateBody } from "@/lib/api-response";
import { adminExtendTrialSchema } from "@/lib/validations";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/admin/tenants/[id]/extend-trial
 * ⏱️ Soma X dias (default: 30 dias) ao período de testes do escritório.
 */
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const admin = await requireSuperAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Acesso proibido. Esta rota é restrita a Super Administradores." },
        { status: 403 }
      );
    }

    const { id } = await params;

    const rawBody = await req.json().catch(() => ({}));
    const validation = validateBody(adminExtendTrialSchema, rawBody);
    if (!validation.success) {
      return validation.errorResponse;
    }

    const { days: daysToAdd } = validation.data;

    const tenant = await prismaAdmin.tenant.findUnique({
      where: { id },
      include: {
        users: {
          where: { role: "OWNER" },
          select: { name: true, email: true },
        },
      },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Escritório não encontrado." }, { status: 404 });
    }

    // Calcula a nova data: se a data anterior já venceu ou era nula, calcula a partir de hoje
    const baseDate =
      tenant.trialEndsAt && new Date(tenant.trialEndsAt) > new Date()
        ? new Date(tenant.trialEndsAt)
        : new Date();

    const newTrialEnd = new Date(baseDate);
    newTrialEnd.setDate(newTrialEnd.getDate() + daysToAdd);

    const updated = await prismaAdmin.tenant.update({
      where: { id },
      data: {
        trialEndsAt: newTrialEnd,
        status: "TRIAL", // Reativa como TRIAL caso estivesse EXPIRED
      },
    });

    // 📧 Disparo assíncrono de e-mail para a arquiteta (não bloqueia a resposta da API)
    const owner = tenant.users[0];
    if (owner?.email) {
      sendTenantStatusEmail({
        tenantName: updated.name,
        recipientEmail: owner.email,
        recipientName: owner.name,
        event: "TRIAL_EXTENDED",
        extraData: {
          days: daysToAdd,
          newTrialEndsAt: newTrialEnd,
        },
      }).catch((err: unknown) => console.error("[ExtendTrial] Falha ao enviar e-mail:", err));
    }

    return NextResponse.json({
      success: true,
      message: `Período de testes estendido em +${daysToAdd} dias com sucesso!`,
      tenant: {
        id: updated.id,
        name: updated.name,
        status: updated.status,
        trialEndsAt: updated.trialEndsAt,
      },
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao estender período de testes.");
  }
}
