import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { sendTenantStatusEmail } from "@/lib/email";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/admin/tenants/[id]/upgrade-to-pro
 * 💎 Transforma o escritório em PRO com status ACTIVE permanente.
 * 
 * 💡 NOTA DE INTEGRAÇÃO FUTURA:
 * Quando integrarmos gateway de pagamento (ex: Mercado Pago / Asaas / Stripe / Pix automático),
 * o webhook de confirmação de pagamento chamará esta mesma lógica de atualização.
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

    const updated = await prismaAdmin.tenant.update({
      where: { id },
      data: {
        plan: "PRO",
        status: "ACTIVE",
      },
    });

    // 📧 Disparo assíncrono de e-mail de boas-vindas ao plano PRO (não bloqueia a API)
    const owner = tenant.users[0];
    if (owner?.email) {
      sendTenantStatusEmail({
        tenantName: updated.name,
        recipientEmail: owner.email,
        recipientName: owner.name,
        event: "UPGRADED_TO_PRO",
      }).catch((err: unknown) => console.error("[UpgradePro] Falha ao enviar e-mail:", err));
    }

    return NextResponse.json({
      success: true,
      message: `Escritório "${updated.name}" atualizado para o plano PRO ativo com sucesso!`,
      tenant: {
        id: updated.id,
        name: updated.name,
        plan: updated.plan,
        status: updated.status,
      },
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("[UpgradePro] Erro ao atualizar para PRO:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar plano do escritório.", details: errMessage },
      { status: 500 }
    );
  }
}
