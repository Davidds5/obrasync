import { NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/metrics
 * 📊 Retorna métricas consolidadas de toda a plataforma (uso exclusivo do Super Admin).
 * Utiliza prismaAdmin (cliente base SEM filtro de tenant).
 */
export async function GET() {
  const admin = await requireSuperAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Acesso proibido. Esta rota é restrita a Super Administradores." },
      { status: 403 }
    );
  }

  try {
    // 1. Total de Escritórios (Tenants) separados por status
    const [
      totalTenants,
      trialTenants,
      activeTenants,
      blockedTenants,
      expiredTenants,
    ] = await Promise.all([
      prismaAdmin.tenant.count(),
      prismaAdmin.tenant.count({ where: { status: "TRIAL" } }),
      prismaAdmin.tenant.count({ where: { status: "ACTIVE" } }),
      prismaAdmin.tenant.count({ where: { status: "BLOCKED" } }),
      prismaAdmin.tenant.count({ where: { status: "EXPIRED" } }),
    ]);

    // 2. Total de Obras (Projects) na plataforma inteira
    const [totalProjects, activeProjects] = await Promise.all([
      prismaAdmin.project.count(),
      prismaAdmin.project.count({ where: { status: { in: ["PLANNING", "IN_PROGRESS"] } } }),
    ]);

    // 3. Total de Clientes Finais com acesso ao portal (invites aceitos / com token)
    const [totalInvites, totalClients] = await Promise.all([
      prismaAdmin.invite.count(),
      prismaAdmin.user.count({ where: { role: "CLIENT" } }),
    ]);

    // 4. Acessos por dia nos últimos 30 dias
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const accessLogs = await prismaAdmin.accessLog.findMany({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      select: {
        createdAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    // Agrupa os acessos por dia (YYYY-MM-DD)
    const accessByDayMap: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0];
      accessByDayMap[key] = 0;
    }

    accessLogs.forEach((log) => {
      const dayKey = log.createdAt.toISOString().split("T")[0];
      if (accessByDayMap[dayKey] !== undefined) {
        accessByDayMap[dayKey]++;
      }
    });

    const accessByDay = Object.entries(accessByDayMap).map(([date, count]) => ({
      date,
      count,
    }));

    return NextResponse.json({
      success: true,
      metrics: {
        tenants: {
          total: totalTenants,
          trial: trialTenants,
          active: activeTenants,
          blocked: blockedTenants,
          expired: expiredTenants,
        },
        projects: {
          total: totalProjects,
          active: activeProjects,
        },
        clients: {
          totalInvites,
          totalClients,
        },
        accessByDay,
        totalAccessLast30Days: accessLogs.length,
      },
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("[AdminMetrics] Erro ao carregar métricas globais:", error);
    return NextResponse.json(
      { error: "Erro ao consultar métricas globais.", details: errMessage },
      { status: 500 }
    );
  }
}
