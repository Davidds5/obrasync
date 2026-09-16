import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prismaAdmin } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { checkRateLimit } from "@/lib/rate-limit";

// POST /api/billing/checkout - Cria sessão de checkout no Stripe para assinatura do Plano PRO
export async function POST(req: NextRequest) {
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

  const origin = req.headers.get("origin") || "https://obrasync.onrender.com";

  if (!stripe) {
    return NextResponse.json({
      success: false,
      isSimulated: true,
      message:
        "O gateway de pagamento Stripe não está com a variável STRIPE_SECRET_KEY configurada. Contate o suporte para ativar o plano.",
    });
  }

  try {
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
      success_url: `${origin}/dashboard?subscription=success`,
      cancel_url: `${origin}/dashboard?subscription=cancelled`,
    });

    return NextResponse.json({
      success: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("[Stripe Checkout Error]:", error);
    return NextResponse.json(
      { error: "Erro ao gerar checkout de assinatura.", details: errMessage },
      { status: 500 }
    );
  }
}
