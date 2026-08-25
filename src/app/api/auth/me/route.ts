import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getTenantContext, revokeAllUserSessions } from "@/lib/auth";

export async function GET() {
  const context = await getTenantContext();
  if (!context) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user: context.user,
    tenant: {
      id: context.tenant.id,
      name: context.tenant.name,
      slug: context.tenant.slug,
      plan: context.tenant.plan,
      brandColor: context.tenant.brandColor,
      logoUrl: context.tenant.logoUrl,
    },
  });
}

export async function DELETE(req: NextRequest) {
  const context = await getTenantContext();
  
  // Se solicitado revokeAll=true (ex: encerrar todas as sessões por segurança)
  const url = new URL(req.url);
  const revokeAll = url.searchParams.get("revokeAll") === "true";

  if (context && revokeAll) {
    await revokeAllUserSessions(context.user.userId);
  }

  await clearSessionCookie();
  return NextResponse.json({
    success: true,
    message: revokeAll
      ? "Todas as sessões ativas foram revogadas com sucesso."
      : "Sessão finalizada com sucesso.",
  });
}

