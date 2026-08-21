import "./globals.css";
import type { Metadata } from "next";
import { Inter, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";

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
  title: "Diário de Obra | Acompanhamento de Obras para Arquitetura",
  description:
    "A plataforma elegante e transparente para arquitetos e escritórios compartilharem o progresso de suas obras com os clientes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${jakarta.variable} ${playfair.variable} antialiased`}>
      <body className="min-h-screen bg-[#faf8f5] text-stone-800 selection:bg-amber-800 selection:text-white font-sans">
        {children}
      </body>
    </html>
  );
}
