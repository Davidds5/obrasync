import { NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * GET /api/health
 * 💓 Endpoint ultrarrápido de monitoramento e liveness probe (Render / UptimeRobot / BetterStack)
 * Previne cold start no plano free do Render e atesta integridade de conexão com o banco Neon.
 */
export async function GET() {
  const startTime = Date.now();
  let dbStatus = "healthy";
  let latencyMs = 0;

  try {
    // Ping leve com query simples no PostgreSQL
    await prismaAdmin.$queryRaw`SELECT 1`;
    latencyMs = Date.now() - startTime;
  } catch (error) {
    dbStatus = "unreachable";
    console.error("[HealthCheck Error]: Falha ao conectar ao banco:", error);
    return NextResponse.json(
      {
        status: "unhealthy",
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        database: {
          status: dbStatus,
          error: "Não foi possível conectar ao banco de dados.",
        },
      },
      { status: 503 }
    );
  }

  return NextResponse.json({
    status: "healthy",
    environment: process.env.NODE_ENV,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus,
      latencyMs,
    },
  });
}
