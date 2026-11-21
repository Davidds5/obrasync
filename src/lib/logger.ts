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
 * 🛡️ Anonimiza endereço IP para conformidade com a LGPD:
 * - IPv4: zera o último octeto (ex: 189.40.12.55 -> 189.40.12.0)
 * - IPv6: trunca mantendo apenas o prefixo de rede /48
 */
export function anonymizeIp(ip?: string | null): string | null {
  if (!ip) return null;
  const cleanIp = ip.split(",")[0].trim();

  // IPv4
  if (cleanIp.includes(".")) {
    const parts = cleanIp.split(".");
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.0`;
    }
  }

  // IPv6
  if (cleanIp === "::1") {
    return "::1";
  }

  if (cleanIp.includes(":")) {
    const parts = cleanIp.split(":");
    return parts.slice(0, 3).join(":") + "::";
  }

  return cleanIp;
}

/**
 * 📊 Registra um evento de acesso no log global da plataforma com Deduplicação Inteligente:
 * 1. Ignora acessos do próprio SUPER_ADMIN (para não inflar suas próprias métricas).
 * 2. Aplica janela de 10 minutos: se o mesmo IP/usuário acessar o mesmo caminho em menos de 10 minutos, NÃO conta como novo acesso.
 * 3. Anonimiza o IP antes de consultar e persistir (LGPD).
 */
export async function logPlatformAccess(params: LogAccessParams) {
  // Ignora o dono da plataforma (Super Admin)
  if (params.role === "SUPER_ADMIN") {
    return;
  }

  try {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const maskedIp = anonymizeIp(params.ip);

    // Verifica se já houve acesso recente do mesmo IP anonimizado ou Usuário no mesmo caminho nos últimos 10 minutos
    const recentLog = await prismaAdmin.accessLog.findFirst({
      where: {
        path: params.path || undefined,
        createdAt: {
          gte: tenMinutesAgo,
        },
        OR: [
          ...(params.userId ? [{ userId: params.userId }] : []),
          ...(maskedIp ? [{ ip: maskedIp }] : []),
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
        ip: maskedIp,
        userAgent: params.userAgent || null,
      },
    });
  } catch (error) {
    // Não bloqueia a requisição principal caso haja erro no log
    console.error("[AccessLog] Erro ao registrar log de acesso:", error);
  }
}
