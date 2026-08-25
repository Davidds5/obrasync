import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/admin/tenants/[id]/block
 * 🚫 Bloqueia ou desbloqueia o acesso de um escritório e de seus membros/clientes.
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
    const block = body.block !== undefined ? Boolean(body.block) : true;

    const tenant = await prismaAdmin.tenant.findUnique({
      where: { id },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Escritório não encontrado." }, { status: 404 });
    }

    const newStatus = block ? "BLOCKED" : "ACTIVE";

    const updated = await prismaAdmin.tenant.update({
      where: { id },
      data: {
        status: newStatus,
      },
    });

    return NextResponse.json({
      success: true,
      message: block
        ? `Escritório "${updated.name}" foi BLOQUEADO com sucesso.`
        : `Escritório "${updated.name}" foi DESBLOQUEADO com sucesso.`,
      tenant: {
        id: updated.id,
        name: updated.name,
        status: updated.status,
      },
    });
  } catch (error: any) {
    console.error("[BlockTenant] Erro ao alterar status de bloqueio:", error);
    return NextResponse.json(
      { error: "Erro ao alterar status do escritório.", details: error.message },
      { status: 500 }
    );
  }
}
