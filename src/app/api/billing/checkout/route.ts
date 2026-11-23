import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prismaAdmin } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { checkRateLimit } from "@/lib/rate-limit";
import { handleApiError, validateBody } from "@/lib/api-response";
import { billingCheckoutSchema } from "@/lib/validations";
import { USER_ROLES } from "@/types";

// POST /api/billing/checkout - Cria sessão de checkout no Stripe para assinatura do Plano PRO
export async function POST(req: NextRequest) {
  try {
    const rate = await checkRateLimit(req, { limit: 10, windowMs: 60 * 1000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Muitas tentativas. Aguarde um instante." },
        { status: 429 }
      );
    }

    const user = await getCurrentUser();
    if (!user || !user.tenantId) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // 🛡️ VULN-02: Apenas OWNER ou SUPER_ADMIN podem gerenciar planos e assinaturas
    if (user.role !== USER_ROLES.OWNER && user.role !== USER_ROLES.SUPER_ADMIN) {
      return NextResponse.json(
        { error: "Apenas proprietários do escritório (OWNER) podem gerenciar planos e assinaturas." },
        { status: 403 }
      );
    }

    const rawBody = await req.json().catch(() => ({}));
    const validation = validateBody(billingCheckoutSchema, rawBody);
    if (!validation.success) {
      return validation.errorResponse;
    }

    const tenant = await prismaAdmin.tenant.findUnique({
      where: { id: user.tenantId },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Escritório não encontrado." }, { status: 404 });
    }

    if (tenant.plan === "PRO" && tenant.status === "ACTIVE") {
      return NextResponse.json(
        { error: "Seu escritório já possui o Plano PRO ativo." },
        { status: 400 }
      );
    }

    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "https://obrasync-delta.vercel.app";

    if (!stripe) {
      return NextResponse.json({
        success: false,
        isSimulated: true,
        message:
          "O gateway de pagamento Stripe não está com a variável STRIPE_SECRET_KEY configurada. Contate o suporte para ativar o plano.",
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "subscription",
      customer_email: user.email,
      client_reference_id: tenant.id,
      metadata: {
        tenantId: tenant.id,
        tenantSlug: tenant.slug,
        userId: user.userId,
      },
      line_items: [
        {
          price_data: {
            currency: "brl",
            product_data: {
              name: "ObraSync PRO — Plano Mensal",
              description: "Obras ilimitadas, portal do cliente com fotos HD e relatórios em tempo real.",
            },
            unit_amount: 9700, // R$ 97,00 por mês
            recurring: {
              interval: "month",
            },
          },
          quantity: 1,
        },
      ],
      success_url: `${origin}/dashboard?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard?payment=cancelled`,
    });

    return NextResponse.json({
      success: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (error: unknown) {
    return handleApiError(error, "Erro ao criar sessão de pagamento no Stripe.");
  }
}
