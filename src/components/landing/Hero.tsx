"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface HeroProps {
  onOpenRegister: () => void;
}

export function Hero({ onOpenRegister }: HeroProps) {
  return (
    <section className="relative mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        
        {/* Coluna 1 (Esquerda): Texto, Título e CTAs */}
        <div className="lg:col-span-7 text-left space-y-6">
          <ScrollReveal delay={0}>
            <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-normal tracking-tight text-[#171717] leading-[1.12]">
              Seu cliente acompanha a obra por um link.
            </h1>
          </ScrollReveal>

          <ScrollReveal delay={80}>
            <p className="text-base sm:text-lg text-zinc-700 leading-relaxed font-sans max-w-xl">
              Fotos por ambiente, cronograma com peso real e relatório em PDF com a sua marca. Sem grupo de WhatsApp.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={160}>
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
              <button
                onClick={onOpenRegister}
                className="btn-tactile w-full sm:w-auto inline-flex items-center justify-center rounded-xl px-7 py-3.5 text-sm font-semibold shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-2"
              >
                Criar conta grátis
              </button>
              <Link
                href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
                className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-sm font-semibold text-[#171717] hover:text-black hover:underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] rounded py-2"
              >
                <span>Ver portal de exemplo</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>
        </div>

        {/* Coluna 2 (Direita): Prévia do Produto em Card Simples */}
        <div className="lg:col-span-5 w-full flex justify-center lg:justify-end">
          <ScrollReveal delay={240} className="w-full max-w-md">
            <div className="w-full rounded-2xl border border-[#E5E7EB] bg-white shadow-xs overflow-hidden interactive-card">
            
            {/* Foto de obra no topo usando next/image */}
            <div className="relative w-full aspect-[16/10] bg-zinc-100 overflow-hidden">
              <Image
                src="/demo/bancada.jpg"
                alt="Foto de vistoria da obra - Bancada em ilha de quartzo"
                width={640}
                height={400}
                className="h-full w-full object-cover"
                priority
              />
            </div>

            {/* Informações da Obra & Barra de Progresso */}
            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
                      Studio Mariana Rios
                    </span>
                    <h2 className="text-base font-semibold text-[#171717] mt-0.5">
                      Reforma Completa - Apto Jardins 340m²
                    </h2>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#171717] shrink-0 pt-0.5">
                    74% concluído
                  </span>
                </div>

                {/* Barra de progresso fina */}
                <div className="mt-3 h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                  <div
                    className="h-full bg-[#18181B] rounded-full progress-animated"
                    style={{ width: "74%" }}
                  />
                </div>
              </div>

              {/* 2 itens de etapa em lista (uma concluída, uma em andamento) */}
              <div className="pt-3 border-t border-[#E5E7EB] space-y-3">
                <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                  Etapas do Cronograma
                </div>

                {/* Etapa 1: Concluída */}
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-zinc-50 border border-[#E5E7EB]/80 interactive-item">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-[#171717]">
                      Demolição, Decapagem e Descarte
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Peso 3 • 100% concluído
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-medium text-[#047857] shrink-0">
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                  </div>
                </div>

                {/* Etapa 2: Em andamento */}
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white border border-[#E5E7EB] interactive-item">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-[#171717]">
                      Instalações Elétricas & Ar-Condicionado
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Peso 4 • 75% concluído
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-medium text-zinc-700 shrink-0">
                    <Clock className="h-4 w-4 text-zinc-500" />
                  </div>
                </div>
              </div>
            </div>

          </div>
          </ScrollReveal>
        </div>

      </div>
    </section>
  );
}
