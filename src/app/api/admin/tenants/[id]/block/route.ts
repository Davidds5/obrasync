import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { sendTenantStatusEmail } from "@/lib/email";
import { handleApiError, validateBody } from "@/lib/api-response";
import { adminBlockTenantSchema } from "@/lib/validations";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/admin/tenants/[id]/block
 * 🚫 Bloqueia ou desbloqueia o acesso de um escritório e de seus membros/clientes.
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
    const validation = validateBody(adminBlockTenantSchema, rawBody);
    if (!validation.success) {
      return validation.errorResponse;
    }

    const { block } = validation.data;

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

    const newStatus = block ? "BLOCKED" : "ACTIVE";

    // 🛡️ Execução atômica em transação:
    // Atualiza status do tenant e, em caso de bloqueio, incrementa tokenVersion de todos os usuários do tenant
    // para revogar instantaneamente qualquer JWT existente emitido anteriormente.
    const [updated] = await prismaAdmin.$transaction([
      prismaAdmin.tenant.update({
        where: { id },
        data: {
          status: newStatus,
        },
      }),
      ...(block
        ? [
            prismaAdmin.user.updateMany({
              where: { tenantId: id },
              data: {
                tokenVersion: {
                  increment: 1,
                },
              },
            }),
          ]
        : []),
    ]);

    // 📧 Disparo assíncrono de e-mail caso a conta tenha sido suspensa/bloqueada
    if (block) {
      const owner = tenant.users[0];
      if (owner?.email) {
        sendTenantStatusEmail({
          tenantName: updated.name,
          recipientEmail: owner.email,
          recipientName: owner.name,
          event: "BLOCKED",
        }).catch((err: unknown) => console.error("[BlockTenant] Falha ao enviar e-mail:", err));
      }
    }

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
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao alterar status de bloqueio do escritório.");
  }
}
