import type { Metadata } from "next";
import { LandingClientWrapper } from "@/components/landing/LandingClientWrapper";

export const metadata: Metadata = {
  title: "ObraSync — Diário de obras para arquitetos",
  description:
    "Acompanhamento de obras com fotos por ambiente, cronograma com peso real e relatórios executivos em PDF com a sua marca.",
  keywords: [
    "gestão de obras",
    "diário de obras",
    "arquitetura",
    "engenharia civil",
    "relatório de obra pdf",
    "magic link",
    "cronograma ponderado",
  ],
  openGraph: {
    title: "ObraSync — Diário de obras para arquitetos",
    description:
      "Acompanhamento de obras com fotos por ambiente, cronograma com peso real e relatórios executivos em PDF com a sua marca.",
    url: "https://obrasync-delta.vercel.app",
    siteName: "ObraSync",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ObraSync — Diário de obras para arquitetos",
    description:
      "Acompanhamento de obras com fotos por ambiente, cronograma com peso real e relatórios executivos em PDF com a sua marca.",
  },
};

/**
 * 🏛️ Página Raiz do ObraSync (Server Component)
 * Renderiza sempre a Landing Page principal.
 */
export default async function Page() {
  return <LandingClientWrapper />;
}
