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
 * 📊 Registra um evento de acesso no log global da plataforma com Deduplicação Inteligente:
 * 1. Ignora acessos do próprio SUPER_ADMIN (para não inflar suas próprias métricas).
 * 2. Aplica janela de 10 minutos: se o mesmo IP/usuário acessar o mesmo caminho em menos de 10 minutos, NÃO conta como novo acesso.
 */
export async function logPlatformAccess(params: LogAccessParams) {
  // Ignora o dono da plataforma (Super Admin)
  if (params.role === "SUPER_ADMIN") {
    return;
  }

  try {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

    // Verifica se já houve acesso recente do mesmo IP ou Usuário no mesmo caminho nos últimos 10 minutos
    const recentLog = await prismaAdmin.accessLog.findFirst({
      where: {
        path: params.path || undefined,
        createdAt: {
          gte: tenMinutesAgo,
        },
        OR: [
          ...(params.userId ? [{ userId: params.userId }] : []),
          ...(params.ip ? [{ ip: params.ip }] : []),
        ],
      },
    });

    // Se já acessou nos últimos 10 minutos, descarta para não inflar as métricas
    if (recentLog) {
      return;
    }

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
