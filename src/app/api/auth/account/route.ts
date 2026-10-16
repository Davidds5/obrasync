import { NextResponse } from "next/server";
import { getTenantContext, clearSessionCookie } from "@/lib/auth";
import { prismaAdmin } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { handleApiError } from "@/lib/api-response";

export const dynamic = "force-dynamic";

/**
 * DELETE /api/auth/account
 * 🛡️ LGPD: Exclusão definitiva de conta e dados pessoais
 * - Se for OWNER: cancela assinatura Stripe e apaga o Tenant completo (cascade em projetos/documentos/usuários do tenant)
 * - Se for STAFF: apaga apenas o próprio registro de User (preservando histórico do tenant com autor nulo)
 * - NUNCA toca em tenants ou dados pertencentes a outros clientes
 */
export async function DELETE() {
  try {
    const context = await getTenantContext();
    if (!context) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { user, tenant } = context;

    // Proteção de segurança: impede auto-exclusão acidental da conta SUPER_ADMIN
    if (user.role === "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "A conta de Super Admin não pode ser excluída por este endpoint." },
        { status: 403 }
      );
    }

    if (user.role === "OWNER") {
      // 1. Se possuir assinatura Stripe ativa, cancela para não haver cobranças futuras
      if (tenant.stripeSubscriptionId && stripe) {
        try {
          await stripe.subscriptions.cancel(tenant.stripeSubscriptionId);
        } catch (stripeErr) {
          console.error("[LGPD Account Delete] Erro ao cancelar assinatura Stripe:", stripeErr);
          // Continua o processo de exclusão para honrar a solicitação LGPD
        }
      }

      // 2. Transação atômica estrita: remove logs do tenant e o próprio Tenant
      await prismaAdmin.$transaction(async (tx) => {
        // Remove logs de acesso associados a este tenant específico
        await tx.accessLog.deleteMany({
          where: { tenantId: tenant.id },
        });

        // Deleta o tenant (as diretivas onDelete: Cascade no schema cuidam de
        // projects, stages, project_updates, documents, invites e users deste tenant)
        await tx.tenant.delete({
          where: { id: tenant.id },
        });
      });
    } else {
      // Para usuários membros (STAFF) que não são donos do escritório:
      // Remove apenas a sua conta pessoal. Os projetos do escritório continuam intactos.
      await prismaAdmin.user.delete({
        where: { id: user.userId },
      });
    }

    // 3. Limpa os cookies de sessão no navegador
    await clearSessionCookie();

    return NextResponse.json({
      success: true,
      message:
        user.role === "OWNER"
          ? "Conta e todos os dados associados ao seu escritório foram excluídos com sucesso."
          : "Sua conta de usuário foi excluída com sucesso.",
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao processar exclusão de conta LGPD.");
  }
}
