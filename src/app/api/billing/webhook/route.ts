import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prismaAdmin } from "@/lib/prisma";
import { sendTenantStatusEmail } from "@/lib/email";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

/**
 * POST /api/billing/webhook
 * Processa eventos de faturamento e assinatura do Stripe com validação criptográfica de assinatura.
 * 
 * Casos tratados:
 * 1. checkout.session.completed -> Ativação de plano PRO e associação de tenant
 * 2. invoice.payment_succeeded -> Renovação recorrente confirmada (status ACTIVE, limpa pastDueSince)
 * 3. invoice.payment_failed -> Falha/Atraso no pagamento (marca PAST_DUE com pastDueSince para tolerância de 7 dias)
 * 4. customer.subscription.updated -> Atualização de ciclo de vida da assinatura
 * 5. customer.subscription.deleted -> Cancelamento definitivo (status EXPIRED / bloqueio)
 */
export async function POST(req: NextRequest) {
  if (!stripe) {
    return NextResponse.json({ error: "Stripe não configurado no servidor." }, { status: 500 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature");

  let event: Stripe.Event;

  try {
    if (webhookSecret) {
      if (!signature) {
        return NextResponse.json(
          { error: "Assinatura do webhook ausente (stripe-signature)." },
          { status: 400 }
        );
      }
      event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } else {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          { error: "STRIPE_WEBHOOK_SECRET não configurado em produção." },
          { status: 500 }
        );
      }
      // Ambiente de teste/dev local sem secret configurado
      event = JSON.parse(rawBody) as Stripe.Event;
    }
  } catch (err: unknown) {
    const errMessage = err instanceof Error ? err.message : "Erro desconhecido";
    console.error("[Stripe Webhook Signature Error]:", errMessage);
    return NextResponse.json({ error: `Webhook Signature Error: ${errMessage}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      // 1. Assinatura realizada no checkout
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const tenantId = session.client_reference_id || session.metadata?.tenantId;

        if (tenantId) {
          const tenant = await prismaAdmin.tenant.update({
            where: { id: tenantId },
            data: {
              plan: "PRO",
              status: "ACTIVE",
              pastDueSince: null,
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

          const owner = tenant.users[0];
          if (owner?.email) {
            await sendTenantStatusEmail({
              tenantName: tenant.name,
              recipientEmail: owner.email,
              recipientName: owner.name,
              event: "UPGRADED_TO_PRO",
            });
          }
          console.log(`[Billing] Escritório "${tenant.name}" (${tenant.id}) ativado no Plano PRO via Stripe.`);
        }
        break;
      }

      // 2. Renovação de fatura confirmada com sucesso
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        const invoiceData = invoice as unknown as { subscription?: string };
        const subscriptionId = typeof invoiceData.subscription === "string" ? invoiceData.subscription : null;

        if (subscriptionId) {
          const updated = await prismaAdmin.tenant.updateMany({
            where: { stripeSubscriptionId: subscriptionId },
            data: {
              plan: "PRO",
              status: "ACTIVE",
              pastDueSince: null,
            },
          });
          console.log(`[Billing] Fatura paga para assinatura ${subscriptionId}. ${updated.count} tenant(s) renovado(s).`);
        }
        break;
      }

      // 3. Pagamento atrasado ou recusado (marca PAST_DUE com tolerância de 7 dias)
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const invoiceData = invoice as unknown as { subscription?: string };
        const subscriptionId = typeof invoiceData.subscription === "string" ? invoiceData.subscription : null;

        if (subscriptionId) {
          const updated = await prismaAdmin.tenant.updateMany({
            where: { stripeSubscriptionId: subscriptionId },
            data: {
              status: "PAST_DUE",
              pastDueSince: new Date(),
            },
          });
          console.warn(`[Billing Alerta] Falha no pagamento da fatura para assinatura ${subscriptionId}. Status alterado para PAST_DUE (graça 7 dias) em ${updated.count} tenant(s).`);
        }
        break;
      }

      // 4. Mudança de status da assinatura no Stripe
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const subStatus = subscription.status;

        let newTenantStatus = "ACTIVE";
        let pastDueSince: Date | null = null;
        if (subStatus === "past_due" || subStatus === "unpaid") {
          newTenantStatus = "PAST_DUE";
          pastDueSince = new Date();
        } else if (subStatus === "canceled" || subStatus === "incomplete_expired") {
          newTenantStatus = "EXPIRED";
        } else if (subStatus === "active" || subStatus === "trialing") {
          newTenantStatus = "ACTIVE";
        }

        await prismaAdmin.tenant.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: newTenantStatus,
            ...(newTenantStatus === "PAST_DUE" ? { pastDueSince } : { pastDueSince: null }),
          },
        });
        console.log(`[Billing] Assinatura ${subscription.id} atualizada para ${subStatus} -> Tenant status: ${newTenantStatus}`);
        break;
      }

      // 5. Assinatura cancelada definitivamente
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await prismaAdmin.tenant.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: "EXPIRED",
            plan: "FREE",
          },
        });
        console.log(`[Billing] Assinatura ${subscription.id} cancelada. Tenant marcado como EXPIRED.`);
        break;
      }

      default:
        console.log(`[Billing] Evento Stripe não monitorado recebido: ${event.type}`);
        break;
    }

    return NextResponse.json({ received: true, eventType: event.type });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("[Stripe Webhook Handler Error]:", error);
    return NextResponse.json(
      { error: "Erro ao processar evento de faturamento.", details: errMessage },
      { status: 500 }
    );
  }
}
