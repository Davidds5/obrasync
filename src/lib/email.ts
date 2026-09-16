import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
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

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://obrasync.onrender.com";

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
            Não deixe os links de acompanhamento dos seus clientes pararem! Assine o Plano PRO e continue com obras ilimitadas.
          </div>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${appUrl}/dashboard" style="background-color: #0f172a; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
              Ativar Plano PRO Agora
            </a>
          </div>
          <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 24px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center;">
            Diário de Obra • Suporte: ${SUPPORT_CONTACT}
          </p>
        </div>
      `;
      break;

    case "TRIAL_EXPIRING_TOMORROW":
      subject = `🚨 Último dia de teste: seu acesso expira amanhã!`;
      html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #292524; background-color: #faf8f5; border-radius: 16px; border: 1px solid #e7e5e4;">
          <h2 style="color: #b91c1c; font-size: 20px; margin-bottom: 12px;">Diário de Obra • Aviso Urgente</h2>
          <p style="font-size: 15px; line-height: 1.6;">${nameGreeting}</p>
          <p style="font-size: 15px; line-height: 1.6;">
            Amanhã é o último dia do período de avaliação do escritório <strong>${tenantName}</strong>.
          </p>
          <div style="background-color: #fee2e2; border: 1px solid #fecaca; padding: 14px 18px; border-radius: 12px; margin: 20px 0; color: #991b1b; font-weight: 600;">
            ⚠️ Após o encerramento, o acesso ao painel e a visualização das obras pelos seus clientes serão pausados.
          </div>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${appUrl}/dashboard" style="background-color: #059669; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
              Garantir Plano PRO (R$ 97/mês)
            </a>
          </div>
          <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 24px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center;">
            Diário de Obra • Suporte: ${SUPPORT_CONTACT}
          </p>
        </div>
      `;
      break;

    case "TRIAL_EXPIRED":
      subject = `🔒 Período de testes encerrado — Reative seu acesso`;
      html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #292524; background-color: #faf8f5; border-radius: 16px; border: 1px solid #e7e5e4;">
          <h2 style="color: #475569; font-size: 20px; margin-bottom: 12px;">Diário de Obra</h2>
          <p style="font-size: 15px; line-height: 1.6;">${nameGreeting}</p>
          <p style="font-size: 15px; line-height: 1.6;">
            O período de 30 dias de avaliação gratuita do seu escritório <strong>${tenantName}</strong> foi concluído.
          </p>
          <p style="font-size: 14px; line-height: 1.6; color: #475569;">
            Todas as suas obras, fotos, etapas e documentos continuam salvos com total segurança no banco de dados. Para reativar o acesso de sua equipe e de seus clientes, basta assinar o Plano PRO.
          </p>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${appUrl}/dashboard" style="background-color: #0f172a; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
              Reativar Acesso PRO
            </a>
          </div>
          <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 24px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center;">
            Diário de Obra • Suporte: ${SUPPORT_CONTACT}
          </p>
        </div>
      `;
      break;

    case "BLOCKED":
      subject = `⚠️ Aviso Importante: Acesso suspenso no Diário de Obra`;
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

  // Se a chave RESEND_API_KEY não estiver configurada no .env, registra log sem quebrar
  if (!resend) {
    console.log(`\n📧 [EMAIL SIMULATION - RESEND NÃO CONFIGURADO]`);
    console.log(`Para: ${recipientEmail}`);
    console.log(`Assunto: ${subject}`);
    console.log(`Evento: ${event}\n`);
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
