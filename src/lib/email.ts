import { Resend } from "resend";

const isProduction = process.env.NODE_ENV === "production";
const resendApiKey = process.env.RESEND_API_KEY;

if (isProduction && (!resendApiKey || resendApiKey.trim() === "")) {
  console.error(
    "[EmailService ERROR] ⚠️ RESEND_API_KEY ausente em ambiente de produção! O envio de e-mails transacionais (boas-vindas, alertas de trial e notificações aos clientes) está inoperante."
  );
}

const resend = resendApiKey ? new Resend(resendApiKey) : null;
const FROM_EMAIL = process.env.EMAIL_FROM || "Diário de Obra <onboarding@resend.dev>";
const SUPPORT_CONTACT = process.env.SUPPORT_CONTACT || "suporte@diariodeobra.com";

export type TenantEmailEvent =
  | "TRIAL_EXTENDED"
  | "UPGRADED_TO_PRO"
  | "BLOCKED"
  | "TRIAL_EXPIRING_SOON"
  | "TRIAL_EXPIRING_TOMORROW"
  | "TRIAL_EXPIRED";

export interface TenantEmailParams {
  tenantName: string;
  recipientEmail: string;
  recipientName?: string;
  event: TenantEmailEvent;
  extraData?: {
    days?: number;
    newTrialEndsAt?: string | Date;
  };
}

/**
 * 📧 Envia e-mail transacional de status para o escritório.
 * Executa de forma 100% segura e assíncrona — NUNCA bloqueia nem quebra a API principal.
 */
export async function sendTenantStatusEmail(params: TenantEmailParams) {
  const { tenantName, recipientEmail, recipientName, event, extraData } = params;

  if (!recipientEmail) {
    console.warn("[EmailService] E-mail de destinatário não fornecido. Ignorando envio.");
    return;
  }

  let subject = "";
  let html = "";

  const nameGreeting = recipientName ? `Olá, <strong>${recipientName}</strong>!` : "Olá!";
  const formattedDate = extraData?.newTrialEndsAt
    ? new Date(extraData.newTrialEndsAt).toLocaleDateString("pt-BR")
    : "Data estendida";

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://obrasync-delta.vercel.app";

  switch (event) {
    case "TRIAL_EXTENDED":
      subject = `🎉 Seu período de testes no Diário de Obra foi estendido!`;
      html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #292524; background-color: #faf8f5; border-radius: 16px; border: 1px solid #e7e5e4;">
          <h2 style="color: #78350f; font-size: 20px; margin-bottom: 12px;">Diário de Obra</h2>
          <p style="font-size: 15px; line-height: 1.6;">${nameGreeting}</p>
          <p style="font-size: 15px; line-height: 1.6;">
            Temos uma ótima notícia! O período de testes do seu escritório <strong>${tenantName}</strong> foi estendido em <strong>${extraData?.days || 30} dias</strong>.
          </p>
          <div style="background-color: #fef3c7; border: 1px solid #fde68a; padding: 14px 18px; border-radius: 12px; margin: 20px 0; color: #92400e; font-weight: 600;">
            ⏳ Seu novo prazo de testes vai até: <u>${formattedDate}</u>
          </div>
          <p style="font-size: 14px; line-height: 1.6; color: #57534e;">
            Aproveite para continuar compartilhando o andamento das obras com seus clientes e surpreendê-los com o acompanhamento pelo WhatsApp.
          </p>
          <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 24px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center;">
            Diário de Obra • Plataforma de Gestão de Obras para Arquitetura
          </p>
        </div>
      `;
      break;

    case "UPGRADED_TO_PRO":
      subject = `💎 Parabéns! Seu escritório agora é PRO no Diário de Obra`;
      html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #292524; background-color: #faf8f5; border-radius: 16px; border: 1px solid #e7e5e4;">
          <h2 style="color: #065f46; font-size: 20px; margin-bottom: 12px;">Diário de Obra • Plano PRO</h2>
          <p style="font-size: 15px; line-height: 1.6;">${nameGreeting}</p>
          <p style="font-size: 15px; line-height: 1.6;">
            É um prazer ter o <strong>${tenantName}</strong> como assinante oficial! A sua conta foi promovida com sucesso para o <strong>Plano PRO Ativo</strong>.
          </p>
          <div style="background-color: #d1fae5; border: 1px solid #a7f3d0; padding: 14px 18px; border-radius: 12px; margin: 20px 0; color: #065f46; font-weight: 600;">
            ✨ Assinatura Ativa: Acesso ilimitado a todas as obras, fotos em alta resolução e portal do cliente sem interrupções.
          </div>
          <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 24px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center;">
            Diário de Obra • Plataforma de Gestão de Obras para Arquitetura
          </p>
        </div>
      `;
      break;

    case "TRIAL_EXPIRING_SOON":
      subject = `⏳ Faltam 5 dias para o término do seu teste no Diário de Obra`;
      html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #292524; background-color: #faf8f5; border-radius: 16px; border: 1px solid #e7e5e4;">
          <h2 style="color: #92400e; font-size: 20px; margin-bottom: 12px;">Diário de Obra • Lembrete de Teste</h2>
          <p style="font-size: 15px; line-height: 1.6;">${nameGreeting}</p>
          <p style="font-size: 15px; line-height: 1.6;">
            O período gratuito de avaliação do escritório <strong>${tenantName}</strong> se encerra em <strong>5 dias</strong> (${formattedDate}).
          </p>
          <div style="background-color: #fef3c7; border: 1px solid #fde68a; padding: 14px 18px; border-radius: 12px; margin: 20px 0; color: #92400e;">
            Para não interromper o acesso aos diários de obras compartilhados com seus clientes, considere assinar o Plano PRO.
          </div>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${appUrl}/dashboard" style="background-color: #78350f; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
              Ver Planos e Assinar
            </a>
          </div>
          <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 24px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center;">
            Diário de Obra • Plataforma de Gestão de Obras para Arquitetura
          </p>
        </div>
      `;
      break;

    case "TRIAL_EXPIRING_TOMORROW":
      subject = `🚨 Seu período de testes termina AMANHÃ no Diário de Obra`;
      html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #292524; background-color: #faf8f5; border-radius: 16px; border: 1px solid #e7e5e4;">
          <h2 style="color: #b45309; font-size: 20px; margin-bottom: 12px;">Diário de Obra • Atenção ao Prazo</h2>
          <p style="font-size: 15px; line-height: 1.6;">${nameGreeting}</p>
          <p style="font-size: 15px; line-height: 1.6;">
            Amanhã é o último dia do período gratuito de testes do escritório <strong>${tenantName}</strong>.
          </p>
          <p style="font-size: 14px; line-height: 1.6; color: #57534e;">
            Após amanhã, o acesso ao painel de gerenciamento e aos links públicos de acompanhamento de obras será pausado até a escolha de um plano.
          </p>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${appUrl}/dashboard" style="background-color: #b45309; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
              Ativar Assinatura PRO Agora
            </a>
          </div>
          <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 24px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center;">
            Diário de Obra • Plataforma de Gestão de Obras para Arquitetura
          </p>
        </div>
      `;
      break;

    case "TRIAL_EXPIRED":
      subject = `⚠️ Período de testes encerrado — Reative seu Diário de Obra`;
      html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #292524; background-color: #faf8f5; border-radius: 16px; border: 1px solid #e7e5e4;">
          <h2 style="color: #991b1b; font-size: 20px; margin-bottom: 12px;">Diário de Obra • Teste Encerrado</h2>
          <p style="font-size: 15px; line-height: 1.6;">${nameGreeting}</p>
          <p style="font-size: 15px; line-height: 1.6;">
            O período de avaliação gratuita do seu escritório <strong>${tenantName}</strong> expirou.
          </p>
          <p style="font-size: 14px; line-height: 1.6; color: #57534e;">
            Seus dados, fotos e obras cadastradas continuam 100% seguros e preservados. Para liberar o acesso imediatamente, basta ativar sua assinatura.
          </p>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${appUrl}/dashboard" style="background-color: #0f172a; color: #ffffff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; display: inline-block;">
              Reativar Meu Acesso
            </a>
          </div>
          <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 24px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center;">
            Diário de Obra • Plataforma de Gestão de Obras para Arquitetura
          </p>
        </div>
      `;
      break;

    case "BLOCKED":
      subject = `⚠️ Notificação sobre o acesso à sua conta no Diário de Obra`;
      html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #292524; background-color: #faf8f5; border-radius: 16px; border: 1px solid #e7e5e4;">
          <h2 style="color: #991b1b; font-size: 20px; margin-bottom: 12px;">Diário de Obra • Aviso de Conta</h2>
          <p style="font-size: 15px; line-height: 1.6;">${nameGreeting}</p>
          <p style="font-size: 15px; line-height: 1.6;">
            Informamos que o acesso à conta do escritório <strong>${tenantName}</strong> foi temporariamente suspenso pela administração da plataforma.
          </p>
          <div style="background-color: #fee2e2; border: 1px solid #fecaca; padding: 14px 18px; border-radius: 12px; margin: 20px 0; color: #991b1b; font-weight: 600;">
            🚫 Para regularizar seu acesso ou esclarecer dúvidas, entre em contato com nosso suporte: ${SUPPORT_CONTACT}
          </div>
          <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 24px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center;">
            Diário de Obra • Suporte ao Cliente
          </p>
        </div>
      `;
      break;
  }

  // Se a chave RESEND_API_KEY não estiver configurada no .env
  if (!resend) {
    if (isProduction) {
      console.error(
        `[EmailService ERROR] Falha no envio de e-mail (${event}) para ${recipientEmail}: RESEND_API_KEY não está configurada em produção.`
      );
    } else {
      console.log(`\n📧 [EMAIL SIMULATION - RESEND NÃO CONFIGURADO]`);
      console.log(`Para: ${recipientEmail}`);
      console.log(`Assunto: ${subject}`);
      console.log(`Evento: ${event}\n`);
    }
    return;
  }

  try {
    const data = await resend.emails.send({
      from: FROM_EMAIL,
      to: recipientEmail,
      subject,
      html,
    });
    console.log(`[EmailService] E-mail (${event}) enviado com sucesso para ${recipientEmail}:`, data);
  } catch (error) {
    // 🛡️ NUNCA quebra a requisição caso o envio falhe
    console.error(`[EmailService] Falha ao enviar e-mail (${event}) para ${recipientEmail}:`, error);
  }
}

export interface ClientUpdateNotificationParams {
  tenantName: string;
  projectName: string;
  clientName: string;
  clientEmail: string;
  magicToken: string;
  updateTitle: string;
  updateDescription: string;
  images?: string[];
}

/**
 * 📲 Notifica o cliente final quando um novo diário de obra com fotos for publicado pela arquiteta.
 */
export async function sendClientNewUpdateNotification(params: ClientUpdateNotificationParams) {
  const {
    tenantName,
    projectName,
    clientName,
    clientEmail,
    magicToken,
    updateTitle,
    updateDescription,
    images = [],
  } = params;

  if (!clientEmail) return;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://obrasync-delta.vercel.app";
  const portalUrl = `${appUrl}/acompanhar/${magicToken}`;

  const subject = `Novo relato da sua obra: ${updateTitle} • ${tenantName}`;
  const imagesHtml = images
    .slice(0, 3)
    .map(
      (img) =>
        `<img src="${img}" alt="Foto da Obra" style="width: 30%; height: 100px; object-fit: cover; border-radius: 8px; margin-right: 2%; display: inline-block;" />`
    )
    .join("");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; color: #1e293b; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0;">
      <div style="border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 24px;">
        <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b;">${tenantName}</span>
        <h1 style="font-size: 20px; font-weight: 800; color: #0f172a; margin: 4px 0 0 0;">Diário de Obra Atualizado</h1>
      </div>

      <p style="font-size: 15px; line-height: 1.6; color: #334155; margin-bottom: 16px;">
        Olá, <strong>${clientName || "Cliente"}</strong>!
      </p>

      <p style="font-size: 15px; line-height: 1.6; color: #334155; margin-bottom: 20px;">
        A equipe de <strong>${tenantName}</strong> acabou de publicar uma nova atualização no acompanhamento da sua obra <strong>${projectName}</strong>:
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <h2 style="font-size: 16px; font-weight: 700; color: #0f172a; margin: 0 0 8px 0;">${updateTitle}</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 ${
          images.length > 0 ? "16px" : "0"
        } 0; white-space: pre-wrap;">${updateDescription}</p>
        
        ${images.length > 0 ? `<div style="margin-top: 12px;">${imagesHtml}</div>` : ""}
      </div>

      <div style="text-align: center; margin: 28px 0;">
        <a href="${portalUrl}" style="background-color: #0f172a; color: #ffffff; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: 700; display: inline-block;">
          Ver Fotos e Etapas no Portal
        </a>
      </div>

      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 12px; color: #94a3b8; text-align: center; margin: 0;">
        Você recebeu este e-mail porque é o proprietário cadastrado da obra ${projectName}.
      </p>
    </div>
  `;

  if (!resend) {
    if (isProduction) {
      console.error(
        `[EmailService ERROR] Falha na notificação de atualização ao cliente (${clientEmail}): RESEND_API_KEY ausente em produção.`
      );
    } else {
      console.log(`\n📧 [SIMULAÇÃO DE E-MAIL AO CLIENTE]`);
      console.log(`Para: ${clientEmail}`);
      console.log(`Assunto: ${subject}`);
      console.log(`Obra: ${projectName}\n`);
    }
    return;
  }

  try {
    const data = await resend.emails.send({
      from: FROM_EMAIL,
      to: clientEmail,
      subject,
      html,
    });
    console.log(`[EmailService] Notificação enviada para o cliente (${clientEmail}):`, data);
  } catch (error) {
    console.error(`[EmailService] Falha ao notificar cliente (${clientEmail}):`, error);
  }
}
