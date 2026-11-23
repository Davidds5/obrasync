import { NextRequest, NextResponse } from "next/server";
import { getTrustedClientIp } from "@/lib/rate-limit";
import { requireSuperAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * 🔒 Rota de Diagnóstico de IP para Auditoria de Segurança.
 * Restrita exclusivamente a SUPER_ADMIN.
 */
export async function GET(req: NextRequest) {
  const admin = await requireSuperAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Acesso proibido. Esta rota é restrita a Super Administradores." },
      { status: 403 }
    );
  }

  const trustedIp = getTrustedClientIp(req);

  return NextResponse.json({
    trustedIp,
    headers: {
      "x-real-ip": req.headers.get("x-real-ip") || null,
      "x-vercel-forwarded-for": req.headers.get("x-vercel-forwarded-for") || null,
      "x-forwarded-for": req.headers.get("x-forwarded-for") || null,
      "x-vercel-ip-country": req.headers.get("x-vercel-ip-country") || null,
      "x-vercel-ip-city": req.headers.get("x-vercel-ip-city") || null,
    },
    runtimeReqIpProperty: (req as any).ip ?? null,
  });
}
