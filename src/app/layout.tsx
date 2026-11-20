import "./globals.css";
import type { Metadata } from "next";
import { Inter, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { GlobalBanner } from "@/components/GlobalBanner";
import OfflineSyncBadge from "@/components/OfflineSyncBadge";
import { CookieBanner } from "@/components/CookieBanner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans-heading",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://obrasync-delta.vercel.app"),
  title: "Diário de Obra | Acompanhamento de Obras para Arquitetura",
  description:
    "A plataforma elegante e transparente para arquitetos e escritórios compartilharem o progresso de suas obras com os clientes.",
  icons: {
    icon: "/icon.jpg",
    apple: "/apple-icon.jpg",
  },
  openGraph: {
    title: "Diário de Obra | Acompanhamento em Tempo Real",
    description: "Acompanhe a evolução da sua reforma com fotos diárias, cronograma ponderado e plantas.",
    url: "https://obrasync-delta.vercel.app",
    siteName: "Diário de Obra",
    images: [
      {
        url: "/opengraph-image.jpg",
        width: 1024,
        height: 1024,
        alt: "Diário de Obra - Arquitetura de Alto Padrão",
      },
    ],
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Diário de Obra | Acompanhamento em Tempo Real",
    description: "Acompanhe a evolução da sua reforma com fotos diárias, cronograma ponderado e plantas.",
    images: ["/opengraph-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${jakarta.variable} ${playfair.variable} antialiased`}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0f172a" />
      </head>
      <body className="min-h-screen bg-[#FAFAFA] text-[#171717] selection:bg-[#171717] selection:text-white font-sans antialiased">
        <OfflineSyncBadge />
        <GlobalBanner />
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}
