const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function simulate() {
  try {
    const whereCondition = {};
    const skip = 0;
    const limit = 20;

    const [totalTenants, rawTenants] = await Promise.all([
      prisma.tenant.count({ where: whereCondition }),
      prisma.tenant.findMany({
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

    console.log("totalTenants:", totalTenants);
    console.log("rawTenants count:", rawTenants.length);

    const now = new Date();
    const tenantsWithActivity = await Promise.all(
      rawTenants.map(async (t) => {
        const owner = (t.users && t.users[0]) || null;
        const lastAccess = await prisma.accessLog.findFirst({
          where: { tenantId: t.id },
          orderBy: { createdAt: "desc" },
          select: { createdAt: true },
        });

        let daysRemainingTrial = null;
        if (t.trialEndsAt) {
          const diffMs = new Date(t.trialEndsAt).getTime() - now.getTime();
          daysRemainingTrial = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        }

        let isOnline = false;
        let lastSeenText = "Nunca acessou";
        let lastSeenAt = null;

        if (lastAccess?.createdAt) {
          lastSeenAt = lastAccess.createdAt.toISOString();
          const diffMinutes = Math.floor((now.getTime() - new Date(lastAccess.createdAt).getTime()) / (1000 * 60));
          if (diffMinutes < 15) {
            isOnline = true;
            lastSeenText = "Online agora";
          } else if (diffMinutes < 60) {
            lastSeenText = `Visto há ${diffMinutes}m`;
          } else if (diffMinutes < 1440) {
            const hours = Math.floor(diffMinutes / 60);
            lastSeenText = `Visto há ${hours}h`;
          } else {
            const days = Math.floor(diffMinutes / 1440);
            lastSeenText = `Visto há ${days}d`;
          }
        }

        return {
          id: t.id,
          name: t.name,
          slug: t.slug,
          plan: t.plan,
          status: t.status,
          brandColor: t.brandColor,
          logoUrl: t.logoUrl,
          createdAt: t.createdAt,
          trialEndsAt: t.trialEndsAt,
          daysRemainingTrial,
          owner: owner
            ? {
                id: owner.id,
                name: owner.name,
                email: owner.email,
              }
            : null,
          totalProjects: t._count.projects,
          totalUsers: t._count.users,
          isOnline,
          lastSeenText,
          lastSeenAt,
        };
      })
    );

    console.log("tenantsWithActivity count:", tenantsWithActivity.length);
    console.log(JSON.stringify(tenantsWithActivity, null, 2));
  } catch (err) {
    console.error("ERRO NA SIMULAÇÃO:", err);
  } finally {
    await prisma.$disconnect();
  }
}

simulate();
