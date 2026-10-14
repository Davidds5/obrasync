import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LandingClientWrapper } from "@/components/landing/LandingClientWrapper";

export const metadata: Metadata = {
  title: "ObraSync — Gestão & Diário de Obras para Escritórios de Arquitetura",
  description:
    "SaaS Multi-Tenant de acompanhamento de obras com cálculo de progresso ponderado real, diário fotográfico de visitas técnicas, relatórios executivos em PDF e portal do cliente via Magic Link sem senha.",
  keywords: [
    "gestão de obras",
    "diário de obras",
    "arquitetura",
    "engenharia civil",
    "relatório de obra pdf",
    "magic link",
    "progresso ponderado",
    "saas multi-tenant",
  ],
  authors: [{ name: "David Silva", url: "https://github.com/Davidds5" }],
  openGraph: {
    title: "ObraSync — O Padrão Ouro para Escritórios de Arquitetura",
    description:
      "Elimine a desordem do WhatsApp. Compartilhe com seus clientes uma revista digital exclusiva da obra, cronograma com pesos reais e relatórios em PDF com sua logomarca.",
    url: "https://obrasync-bf1t.onrender.com",
    siteName: "ObraSync",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ObraSync — Gestão & Diário de Obras",
    description:
      "Acompanhamento de obras com a elegância e o rigor que seu escritório exige.",
  },
};

/**
 * 🏛️ Página Raiz do ObraSync (Server Component)
 * - Se o visitante possui sessão ativa (obrasync_session válida), redireciona direto
 *   para o painel de controle (/admin para SUPER_ADMIN ou /dashboard para arquitetos).
 * - Se o visitante não está autenticado, renderiza a Landing Page de alta conversão.
 */
export default async function Page() {
  const user = await getCurrentUser();

  if (user) {
    if (user.role === "SUPER_ADMIN") {
      redirect("/admin");
    } else {
      redirect("/dashboard");
    }
  }

  return <LandingClientWrapper />;
}
