import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prismaAdmin } from "@/lib/prisma";
import { sendTenantStatusEmail } from "@/lib/email";
import Stripe from "stripe";

// POST /api/billing/webhook - Processa confirmação e cancelamento automático de assinaturas Stripe
export async function POST(req: NextRequest) {
  if (!stripe) {
    return NextResponse.json({ error: "Stripe não configurado no servidor." }, { status: 500 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature");

  let event: Stripe.Event;

  try {
    if (webhookSecret && signature) {
      event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } else {
      // Em modo sem segredo configurado (para testes locais/dev)
      event = JSON.parse(rawBody) as Stripe.Event;
    }
  } catch (err: unknown) {
    const errMessage = err instanceof Error ? err.message : "Erro desconhecido";
    console.error("[Stripe Webhook Signature Error]:", errMessage);
    return NextResponse.json({ error: `Webhook Error: ${errMessage}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      // 1. Assinatura realizada com sucesso no checkout
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const tenantId = session.client_reference_id || session.metadata?.tenantId;

        if (tenantId) {
          const tenant = await prismaAdmin.tenant.update({
            where: { id: tenantId },
            data: {
              plan: "PRO",
              status: "ACTIVE",
              stripeCustomerId: (session.customer as string) || null,
              stripeSubscriptionId: (session.subscription as string) || null,
            },
            include: {
              users: {
                where: { role: "OWNER" },
                select: { email: true, name: true },
              },
            },
          });

          // Dispara e-mail de comemoração PRO via Resend
          const owner = tenant.users[0];
          if (owner?.email) {
            await sendTenantStatusEmail({
              tenantName: tenant.name,
              recipientEmail: owner.email,
              recipientName: owner.name,
              event: "UPGRADED_TO_PRO",
            });
          }
          console.log(`[Billing] Escritório ${tenant.name} (${tenant.id}) promovido para PRO via Stripe.`);
        }
        break;
      }

      // 2. Renovação recorrente confirmada
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        const invoiceData = invoice as unknown as { subscription?: string };
        const subscriptionId = typeof invoiceData.subscription === "string" ? invoiceData.subscription : null;

        if (subscriptionId) {
          await prismaAdmin.tenant.updateMany({
            where: { stripeSubscriptionId: subscriptionId },
            data: {
              plan: "PRO",
              status: "ACTIVE",
            },
          });
        }
        break;
      }

      // 3. Assinatura cancelada ou expirada por inadimplência
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await prismaAdmin.tenant.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: "EXPIRED",
          },
        });
        console.log(`[Billing] Assinatura ${subscription.id} cancelada. Tenant marcado como EXPIRED.`);
        break;
      }

      default:
        // Outros eventos recebidos são apenas confirmados
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("[Stripe Webhook Handler Error]:", error);
    return NextResponse.json(
      { error: "Erro ao processar evento de faturamento.", details: errMessage },
      { status: 500 }
    );
  }
}
