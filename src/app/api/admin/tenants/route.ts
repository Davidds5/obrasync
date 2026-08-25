import { NextRequest, NextResponse } from "next/server";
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

  const whereCondition: any = {};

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

    const tenants = rawTenants.map((t) => {
      const owner = t.users[0] || null;

      // Calcular dias restantes de trial se estiver em TRIAL
      let daysRemainingTrial: number | null = null;
      if (t.trialEndsAt) {
        const diffMs = new Date(t.trialEndsAt).getTime() - now.getTime();
        daysRemainingTrial = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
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
      };
    });

    return NextResponse.json({
      success: true,
      tenants,
      pagination: {
        page,
        limit,
        total: totalTenants,
        totalPages: Math.ceil(totalTenants / limit),
      },
    });
  } catch (error: any) {
    console.error("[AdminTenants] Erro ao listar escritórios:", error);
    return NextResponse.json(
      { error: "Erro ao consultar lista de escritórios.", details: error.message },
      { status: 500 }
    );
  }
}
