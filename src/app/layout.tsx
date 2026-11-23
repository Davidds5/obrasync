import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { GlobalBanner } from "@/components/GlobalBanner";
import OfflineSyncBadge from "@/components/OfflineSyncBadge";
import { CookieBanner } from "@/components/CookieBanner";

export const viewport: Viewport = {
  themeColor: "#18181B",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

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
  title: "ObraSync — Diário de obras para arquitetos",
  description:
    "Acompanhamento de obras com fotos por ambiente, cronograma com peso real e relatórios executivos em PDF com a sua marca.",
  icons: {
    icon: "/icon.jpg",
    apple: "/apple-icon.jpg",
  },
  openGraph: {
    title: "ObraSync — Diário de obras para arquitetos",
    description:
      "Acompanhamento de obras com fotos por ambiente, cronograma com peso real e relatórios executivos em PDF com a sua marca.",
    url: "https://obrasync-delta.vercel.app",
    siteName: "ObraSync",
    images: [
      {
        url: "/opengraph-image.jpg",
        width: 1024,
        height: 1024,
        alt: "ObraSync - Diário de obras para arquitetos",
      },
    ],
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ObraSync — Diário de obras para arquitetos",
    description:
      "Acompanhamento de obras com fotos por ambiente, cronograma com peso real e relatórios executivos em PDF com a sua marca.",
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
