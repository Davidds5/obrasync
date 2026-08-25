import { prismaAdmin } from "@/lib/prisma";

export interface LogAccessParams {
  tenantId?: string | null;
  userId?: string | null;
  role?: string | null;
  path?: string | null;
  ip?: string | null;
  userAgent?: string | null;
}

/**
 * 📊 Registra um evento de acesso no log global da plataforma.
 * Executado assincronamente sem bloquear a resposta da requisição.
 */
export async function logPlatformAccess(params: LogAccessParams) {
  try {
    await prismaAdmin.accessLog.create({
      data: {
        tenantId: params.tenantId || null,
        userId: params.userId || null,
        role: params.role || null,
        path: params.path || null,
        ip: params.ip || null,
        userAgent: params.userAgent || null,
      },
    });
  } catch (error) {
    // Não bloqueia a requisição principal caso haja erro no log
    console.error("[AccessLog] Erro ao registrar log de acesso:", error);
  }
}
