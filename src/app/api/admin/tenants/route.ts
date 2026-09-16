import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prismaAdmin } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/tenants
 * 📋 Lista paginada de todos os escritórios da plataforma para o Super Admin.
 * Retorna: nome do escritório, e-mail do dono, data de cadastro, status, plano, obras e dias restantes de trial.
 */
export async function GET(req: NextRequest) {
  const admin = await requireSuperAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Acesso proibido. Esta rota é restrita a Super Administradores." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));
  const search = searchParams.get("search")?.trim();
  const statusFilter = searchParams.get("status")?.trim();

  const skip = (page - 1) * limit;

  const whereCondition: Prisma.TenantWhereInput = {};

  if (search) {
    whereCondition.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { slug: { contains: search, mode: "insensitive" } },
      { users: { some: { email: { contains: search, mode: "insensitive" } } } },
    ];
  }

  if (statusFilter && ["TRIAL", "ACTIVE", "BLOCKED", "EXPIRED"].includes(statusFilter)) {
    whereCondition.status = statusFilter;
  }

  try {
    const [totalTenants, rawTenants] = await Promise.all([
      prismaAdmin.tenant.count({ where: whereCondition }),
      prismaAdmin.tenant.findMany({
        where: whereCondition,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          users: {
            where: { role: "OWNER" },
            select: { id: true, name: true, email: true, createdAt: true },
          },
          _count: {
            select: {
              projects: true,
              users: true,
            },
          },
        },
      }),
    ]);

    const now = new Date();

    // 🕒 Busca o último acesso de cada tenant em paralelo
    const tenantsWithActivity = await Promise.all(
      rawTenants.map(async (t) => {
        const owner = t.users[0] || null;

        // Último log de acesso deste escritório
        const lastAccess = await prismaAdmin.accessLog.findFirst({
          where: { tenantId: t.id },
          orderBy: { createdAt: "desc" },
          select: { createdAt: true },
        });

        // Calcular dias restantes de trial se estiver em TRIAL
        let daysRemainingTrial: number | null = null;
        if (t.trialEndsAt) {
          const diffMs = new Date(t.trialEndsAt).getTime() - now.getTime();
          daysRemainingTrial = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        }

        // Calcula se está Online agora (acesso nos últimos 15 min) ou tempo inativo
        let isOnline = false;
        let lastSeenText = "Nunca acessou";
        let lastSeenAt: string | null = null;

        if (lastAccess?.createdAt) {
          lastSeenAt = lastAccess.createdAt.toISOString();
          const diffMinutes = Math.floor((now.getTime() - new Date(lastAccess.createdAt).getTime()) / (1000 * 60));

          if (diffMinutes < 15) {
            isOnline = true;
            lastSeenText = "Online agora";
          } else if (diffMinutes < 60) {
            lastSeenText = `Visto há ${diffMinutes} min`;
          } else if (diffMinutes < 1440) {
            const hours = Math.floor(diffMinutes / 60);
            lastSeenText = `Visto há ${hours}h`;
          } else {
            const days = Math.floor(diffMinutes / 1440);
            lastSeenText = `Inativo há ${days} dia(s)`;
          }
        }

        return {
          id: t.id,
          name: t.name,
          slug: t.slug,
          plan: t.plan,
          status: t.status,
          trialStartedAt: t.trialStartedAt,
          trialEndsAt: t.trialEndsAt,
          daysRemainingTrial,
          brandColor: t.brandColor,
          createdAt: t.createdAt,
          owner: owner ? { name: owner.name, email: owner.email } : null,
          totalProjects: t._count.projects,
          totalUsers: t._count.users,
          isOnline,
          lastSeenText,
          lastSeenAt,
        };
      })
    );

    return NextResponse.json({
      success: true,
      tenants: tenantsWithActivity,
      pagination: {
        page,
        limit,
        total: totalTenants,
        totalPages: Math.ceil(totalTenants / limit),
      },
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("[AdminTenants] Erro ao listar escritórios:", error);
    return NextResponse.json(
      { error: "Erro ao consultar lista de escritórios.", details: errMessage },
      { status: 500 }
    );
  }
}
