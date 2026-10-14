"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Eye,
  CheckCircle2,
  Clock,
  FileDown,
} from "lucide-react";

interface HeroProps {
  onOpenRegister: () => void;
}

export function Hero({ onOpenRegister }: HeroProps) {
  const [activeShowcaseTab, setActiveShowcaseTab] = useState<
    "diario" | "etapas" | "relatorio"
  >("diario");

  return (
    <section className="relative mx-auto max-w-5xl px-4 sm:px-6 pt-12 sm:pt-16 pb-16 text-center">
      {/* Luz ambiente sutil terrosa */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-[400px] bg-gradient-to-b from-[#C85A17]/10 via-[#FAF7F2] to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Selo Tátil de Certificação */}
      <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(200,90,23,0.3)] bg-white px-3.5 py-1 text-xs font-bold text-[#C85A17] shadow-sm mb-6">
        <Sparkles className="h-3.5 w-3.5 text-[#C85A17]" />
        <span>O Padrão Ouro para Escritórios de Arquitetura & Obras</span>
      </div>

      {/* Título Imponente Editorial */}
      <h1 className="font-serif-editorial text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-[#1F140E] leading-[1.14]">
        Acompanhamento de obras com a elegância e o rigor que seu escritório exige.
      </h1>

      {/* Subtítulo Sóbrio e Preciso */}
      <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base text-[#5C453B] leading-relaxed">
        Elimine a desordem do WhatsApp. Compartilhe com seus clientes uma revista digital exclusiva com fotos em alta definição, cronograma com pesos reais e relatórios executivos em PDF com sua logomarca.
      </p>

      {/* Grupo de Ação Principal Tátil */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
        <button
          onClick={onOpenRegister}
          className="btn-tactile w-full sm:w-auto flex items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 text-sm font-bold shadow-md"
        >
          <span>Cadastrar Meu Escritório Grátis</span>
          <ArrowRight className="h-4 w-4" />
        </button>
        <Link
          href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
          className="btn-secondary-tactile w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold"
        >
          <Eye className="h-4 w-4 text-[#C85A17]" />
          <span>Explorar Demonstração ao Vivo</span>
        </Link>
      </div>

      <p className="mt-4 text-[11px] text-[#856E64] font-medium">
        ✓ Sem cartão de crédito • 1 obra ativa inclusa grátis • Configuração em 60 segundos
      </p>

      {/* ==========================================================================
          SHOWCASE INTERATIVO AO VIVO — O PRODUTO REAL EM SUAS MÃOS
          ========================================================================== */}
      <div className="mt-12 text-left">
        <div className="card-surface rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-xl">
          {/* Barra de Controle Superior do Showcase */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[rgba(45,25,15,0.1)] pb-4 mb-6 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1F140E] text-[#FAF6F0] text-xs font-bold">
                OS
              </div>
              <div>
                <h3 className="font-heading text-xs sm:text-sm font-bold text-[#1F140E]">
                  Studio Mariana Rios Arquitetura
                </h3>
                <p className="text-[10px] text-[#856E64]">Reforma Completa — Apto Jardins 340m²</p>
              </div>
            </div>

            {/* Seletor Segmentado de Abas */}
            <div className="grid grid-cols-3 gap-1 bg-[#EDE4D8] p-1 rounded-xl">
              <button
                onClick={() => setActiveShowcaseTab("diario")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  activeShowcaseTab === "diario"
                    ? "bg-white text-[#1F140E] shadow-sm"
                    : "text-[#5C453B] hover:text-[#1F140E]"
                }`}
              >
                Diário Fotográfico
              </button>
              <button
                onClick={() => setActiveShowcaseTab("etapas")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  activeShowcaseTab === "etapas"
                    ? "bg-white text-[#1F140E] shadow-sm"
                    : "text-[#5C453B] hover:text-[#1F140E]"
                }`}
              >
                Cronograma
              </button>
              <button
                onClick={() => setActiveShowcaseTab("relatorio")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  activeShowcaseTab === "relatorio"
                    ? "bg-white text-[#1F140E] shadow-sm"
                    : "text-[#5C453B] hover:text-[#1F140E]"
                }`}
              >
                Relatório PDF
              </button>
            </div>
          </div>

          {/* Aba 1: Diário Fotográfico */}
          {activeShowcaseTab === "diario" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#856E64]">
                  Linha do Tempo de Visitas Técnicas
                </span>
                <span className="rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 border border-emerald-300">
                  Acesso Seguro sem Senha
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="interactive-card rounded-2xl border border-[rgba(45,25,15,0.1)] bg-[#FAF7F2] p-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-[#856E64]">
                      <span>Ontem às 14:30</span>
                      <span className="font-bold text-[#C85A17]">Instalações & Climatização</span>
                    </div>
                    <h4 className="font-serif-editorial text-base font-bold text-[#1F140E]">
                      Conclusão dos Dutos VRF no Living
                    </h4>
                    <p className="text-xs text-[#5C453B] leading-relaxed">
                      Toda a tubulação de cobre e drenos foram embutidos sem perfuração da alvenaria estrutural original.
                    </p>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <img
                      src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80"
                      alt="Tubulações VRF"
                      className="h-24 w-full rounded-xl object-cover border border-[rgba(45,25,15,0.1)]"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80"
                      alt="Acabamento de teto"
                      className="h-24 w-full rounded-xl object-cover border border-[rgba(45,25,15,0.1)]"
                    />
                  </div>
                </div>

                <div className="interactive-card rounded-2xl border border-[rgba(45,25,15,0.1)] bg-[#FAF7F2] p-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-[#856E64]">
                      <span>Há 3 dias</span>
                      <span className="font-bold text-[#C85A17]">Marcenaria & Marmoraria</span>
                    </div>
                    <h4 className="font-serif-editorial text-base font-bold text-[#1F140E]">
                      Instalação da Bancada de Quartzo
                    </h4>
                    <p className="text-xs text-[#5C453B] leading-relaxed">
                      Cortes em 45 graus impecáveis na ilha gourmet. Teste de vedação hidráulica 100% aprovado.
                    </p>
                  </div>
                  <div className="mt-3">
                    <img
                      src="https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=600&q=80"
                      alt="Bancada instalada"
                      className="h-24 w-full rounded-xl object-cover border border-[rgba(45,25,15,0.1)]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Aba 2: Cronograma */}
          {activeShowcaseTab === "etapas" && (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-bold text-[#1F140E]">
                <span>Progresso Ponderado Real</span>
                <span className="text-[#C85A17] font-mono text-sm">74% Concluído</span>
              </div>
              <div className="h-3 w-full rounded-full bg-[#EDE4D8] overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#C85A17] to-[#A25265] w-[74%] rounded-full" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <div className="interactive-item rounded-xl border border-[rgba(45,25,15,0.1)] bg-[#FAF7F2] p-3 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#1F140E]">Demolições & Alvenaria</span>
                    <p className="text-[10px] text-[#856E64]">Peso 4 • 100% Concluído</p>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="interactive-item rounded-xl border border-[rgba(45,25,15,0.1)] bg-[#FAF7F2] p-3 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#1F140E]">Instalações Hidráulicas</span>
                    <p className="text-[10px] text-[#856E64]">Peso 3 • 100% Concluído</p>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="interactive-item rounded-xl border border-[rgba(45,25,15,0.1)] bg-white p-3 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#1F140E]">Marcenaria & Móveis Planejados</span>
                    <p className="text-[10px] text-[#C85A17] font-bold">Peso 4 • 45% Concluído</p>
                  </div>
                  <Clock className="h-4 w-4 text-amber-600" />
                </div>
                <div className="interactive-item rounded-xl border border-[rgba(45,25,15,0.1)] bg-white p-3 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#1F140E]">Pintura & Acabamentos Finos</span>
                    <p className="text-[10px] text-[#856E64]">Peso 2 • Aguardando Marcenaria</p>
                  </div>
                  <span className="text-[10px] font-bold text-[#856E64]">Fase 5/6</span>
                </div>
              </div>
            </div>
          )}

          {/* Aba 3: Relatório PDF com Download Real em /api/demo/pdf */}
          {activeShowcaseTab === "relatorio" && (
            <div className="card-surface rounded-2xl border border-[rgba(45,25,15,0.12)] bg-[#FAF7F2] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C85A17]">
                  Documento Oficial em PDF (@react-pdf/renderer)
                </span>
                <h4 className="font-serif-editorial text-lg font-bold text-[#1F140E]">
                  Relatório Executivo de Evolução da Obra
                </h4>
                <p className="text-xs text-[#5C453B]">
                  Gere documentos executivos em alta definição formatados com a logomarca do seu escritório, linha do tempo fotográfica e status ponderado em 1 clique.
                </p>
              </div>
              <a
                href="/api/demo/pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-tactile shrink-0 flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold shadow-md hover:no-underline"
              >
                <FileDown className="h-4 w-4" />
                <span>Baixar Exemplo PDF</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
