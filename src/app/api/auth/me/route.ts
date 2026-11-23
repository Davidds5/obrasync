import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getTenantContext, revokeAllUserSessions } from "@/lib/auth";
import { handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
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
  } catch (error) {
    return handleApiError(error, "Erro ao obter sessão do usuário.");
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const context = await getTenantContext();

    // 🛡️ VULN-03: Revogação compulsória de sessão no servidor via incremento de tokenVersion
    if (context) {
      await revokeAllUserSessions(context.user.userId);
    }

    await clearSessionCookie();
    return NextResponse.json({
      success: true,
      message: "Sessão finalizada com sucesso e revogada no servidor.",
    });
  } catch (error) {
    return handleApiError(error, "Erro ao encerrar sessão.");
  }
}

