import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/admin/tenants/[id]/extend-trial
 * ⏱️ Soma X dias (default: 30 dias) ao período de testes do escritório.
 */
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const admin = await requireSuperAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Acesso proibido. Esta rota é restrita a Super Administradores." },
      { status: 403 }
    );
  }

  const { id } = await params;

  try {
    const body = await req.json().catch(() => ({}));
    const daysToAdd = Math.max(1, Number(body.days || 30));

    const tenant = await prismaAdmin.tenant.findUnique({
      where: { id },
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
  } catch (error: any) {
    console.error("[ExtendTrial] Erro ao estender trial:", error);
    return NextResponse.json(
      { error: "Erro ao estender período de testes.", details: error.message },
      { status: 500 }
    );
  }
}
