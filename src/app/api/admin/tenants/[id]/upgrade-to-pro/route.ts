import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";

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
  } catch (error: any) {
    console.error("[UpgradePro] Erro ao atualizar para PRO:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar plano do escritório.", details: error.message },
      { status: 500 }
    );
  }
}
