import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

export const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, {
      apiVersion: "2025-02-24.acacia" as any,
    })
  : null;

export const PRO_PLAN_PRICE_ID = process.env.STRIPE_PRO_PRICE_ID || "price_obra_sync_pro_monthly";
export const PRO_PLAN_AMOUNT = 9700; // R$ 97,00 em centavos (caso use checkout direto sem Price ID pré-criado)
