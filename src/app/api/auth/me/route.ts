import { NextResponse } from "next/server";
import { clearSessionCookie, getTenantContext } from "@/lib/auth";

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

export async function DELETE() {
  await clearSessionCookie();
  return NextResponse.json({ success: true, message: "Sessão finalizada com sucesso." });
}
