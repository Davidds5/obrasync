import "./globals.css";
import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
});

export const metadata: Metadata = {
  title: "ObraSync | Acompanhamento de Obras para Arquitetura",
  description:
    "A plataforma elegante e transparente para arquitetos e escritórios compartilharem o progresso de suas obras com os clientes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${jakarta.variable} antialiased`}>
      <body className="min-h-screen bg-[#faf8f5] text-stone-800 selection:bg-amber-700 selection:text-white font-sans">
        {children}
      </body>
    </html>
  );
}
