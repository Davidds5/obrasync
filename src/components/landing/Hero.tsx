"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  CheckCircle2,
  Clock,
  FileDown,
  ShieldCheck,
  Calendar,
  Layers,
  Camera,
  FileText,
  MapPin,
  Lock,
} from "lucide-react";

interface HeroProps {
  onOpenRegister: () => void;
}

export function Hero({ onOpenRegister }: HeroProps) {
  const [activeShowcaseTab, setActiveShowcaseTab] = useState<
    "diario" | "etapas" | "relatorio"
  >("diario");

  return (
    <section className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-16 sm:pt-24 pb-20 text-center">
      {/* 1. Pequena Etiqueta Acima do Título */}
      <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#64748B] shadow-xs mb-8">
        <span className="h-1.5 w-1.5 rounded-full bg-[#171717]" />
        <span>Plataforma de Gestão e Diário de Obras para Arquitetura</span>
      </div>

      {/* 2. Título Principal Editorial */}
      <h1 className="font-serif-editorial text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-[#171717] leading-[1.12] max-w-4xl mx-auto">
        Acompanhamento de obras com a elegância e o rigor que seu escritório exige.
      </h1>

      {/* 3. Descrição */}
      <p className="mt-6 max-w-2xl mx-auto text-base sm:text-lg text-[#64748B] leading-relaxed font-sans">
        Elimine a desordem do WhatsApp. Compartilhe com seus clientes uma revista digital exclusiva com fotos em alta definição, cronograma com pesos reais e relatórios executivos em PDF com sua logomarca.
      </p>

      {/* 4. Grupo de Botões */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
        <button
          onClick={onOpenRegister}
          className="btn-tactile w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold shadow-xs"
        >
          <span>Cadastrar Meu Escritório Grátis</span>
          <ArrowRight className="h-4 w-4" />
        </button>
        <Link
          href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
          className="btn-secondary-tactile w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
        >
          <Eye className="h-4 w-4 text-[#64748B]" />
          <span>Explorar Demonstração ao Vivo</span>
        </Link>
      </div>

      {/* 5. Informação Discreta */}
      <p className="mt-4 text-xs text-[#64748B] font-normal">
        Sem cartão de crédito • 1 obra ativa inclusa grátis • Configuração em 60 segundos
      </p>

      {/* ==========================================================================
          6. DEMONSTRAÇÃO DO PRODUTO (SHOWCASE REALISTA DE SAAS)
          ========================================================================== */}
      <div className="mt-14 sm:mt-18 text-left">
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E5E7EB] shadow-[0_4px_30px_-4px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.02)] overflow-hidden">
          
          {/* Barra Superior estilo Navegador / SaaS Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 py-3.5 border-b border-[#E5E7EB] bg-[#FAFAFA]/70 text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
              <span className="ml-2 font-mono text-[11px] text-[#64748B] flex items-center gap-1">
                <Lock className="h-3 w-3 text-[#64748B]" />
                obrasync.com/painel/studio-arche/residencia-fasano
              </span>
            </div>

            {/* Indicador de Segurança e Acesso */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[11px] font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
              <span>Portal do Cliente • Acesso Seguro via Magic Link</span>
            </div>
          </div>

          {/* Cabeçalho da Obra & Navegação entre Abas */}
          <div className="px-5 sm:px-8 pt-6 pb-5 border-b border-[#E5E7EB]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              
              {/* Escritório & Identificação da Obra */}
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#171717] text-white font-serif-editorial text-sm font-bold shadow-xs">
                  SA
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#171717]">
                      Studio Arche Arquitetura & Interiores
                    </h3>
                    <span className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium text-[#64748B]">
                      Ativo
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-[#64748B]">
                    <span className="font-medium text-[#171717]">
                      Residência Fasano
                    </span>
                    <span>•</span>
                    <span>Reforma Completa 420m²</span>
                    <span className="hidden sm:inline">•</span>
                    <span className="hidden sm:flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#64748B]" />
                      Jardins, São Paulo
                    </span>
                  </div>
                </div>
              </div>

              {/* Navegação entre Diário Fotográfico, Cronograma e Relatório PDF */}
              <div className="inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] border border-[#E5E7EB] self-start lg:self-auto">
                <button
                  onClick={() => setActiveShowcaseTab("diario")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeShowcaseTab === "diario"
                      ? "bg-white text-[#171717] shadow-xs"
                      : "text-[#64748B] hover:text-[#171717]"
                  }`}
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Diário Fotográfico</span>
                </button>
                <button
                  onClick={() => setActiveShowcaseTab("etapas")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeShowcaseTab === "etapas"
                      ? "bg-white text-[#171717] shadow-xs"
                      : "text-[#64748B] hover:text-[#171717]"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Cronograma</span>
                </button>
                <button
                  onClick={() => setActiveShowcaseTab("relatorio")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeShowcaseTab === "relatorio"
                      ? "bg-white text-[#171717] shadow-xs"
                      : "text-[#64748B] hover:text-[#171717]"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Relatório PDF</span>
                </button>
              </div>

            </div>
          </div>

          {/* Área de Conteúdo da Aba Ativa */}
          <div className="p-5 sm:p-8 bg-white">
            
            {/* ABA 1: DIÁRIO FOTOGRÁFICO */}
            {activeShowcaseTab === "diario" && (
              <div className="space-y-6">
                
                {/* Linha do Tempo e Informações de Visita Técnica */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-[#E5E7EB] gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                      Linha do Tempo de Visitas Técnicas
                    </span>
                    <span className="text-xs text-[#64748B]">• 14 vistorias catalogadas</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#047857]" />
                    <span>Visível ao cliente via Magic Link</span>
                  </div>
                </div>

                {/* Cards de Atividades Realizadas com Fotos Reais */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  
                  {/* Card 1: Instalações VRF */}
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 flex flex-col justify-between hover:border-neutral-300 transition-colors">
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#64748B] mb-2">
                        <span className="font-medium text-[#171717]">Visita Técnica #14</span>
                        <span>Ontem às 14:30</span>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-2">
                        <span className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium text-[#171717]">
                          Instalações & Climatização
                        </span>
                        <span className="text-xs text-[#64748B]">• Living Integrado</span>
                      </div>

                      <h4 className="font-serif-editorial text-base font-semibold text-[#171717] mb-2">
                        Conclusão dos Dutos VRF no Living
                      </h4>

                      <p className="text-xs text-[#64748B] leading-relaxed mb-4">
                        Tubulações frigorígenas de cobre e rede de drenos instaladas sem perfuração da alvenaria estrutural. Teste de estanqueidade e pressurização com nitrogênio 100% aprovado.
                      </p>
                    </div>

                    <div>
                      {/* Galeria de Fotos Reais de Obras */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="relative group overflow-hidden rounded-lg border border-[#E5E7EB]">
                          <img
                            src="/demo/vrf.jpg"
                            alt="Tubulação VRF embutida"
                            className="h-28 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <span className="absolute bottom-1.5 left-1.5 bg-[#171717]/80 backdrop-blur-xs text-white text-[9px] font-medium px-1.5 py-0.5 rounded">
                            Infra VRF
                          </span>
                        </div>
                        <div className="relative group overflow-hidden rounded-lg border border-[#E5E7EB]">
                          <img
                            src="/demo/teto.jpg"
                            alt="Acabamento de teto e iluminação"
                            className="h-28 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <span className="absolute bottom-1.5 left-1.5 bg-[#171717]/80 backdrop-blur-xs text-white text-[9px] font-medium px-1.5 py-0.5 rounded">
                            Forro & Cortineiro
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-[11px] text-[#64748B]">
                        <span>Resp: Arq. Lucas Mendes (CAU A1429)</span>
                        <span className="text-[#047857] font-medium">Aprovado para fechamento</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Marcenaria & Bancada */}
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 flex flex-col justify-between hover:border-neutral-300 transition-colors">
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#64748B] mb-2">
                        <span className="font-medium text-[#171717]">Visita Técnica #13</span>
                        <span>18 de Nov às 10:15</span>
                      </div>

                      <div className="flex items-center gap-2 mb-2">
                        <span className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium text-[#171717]">
                          Marcenaria & Marmoraria
                        </span>
                        <span className="text-xs text-[#64748B]">• Cozinha Gourmet</span>
                      </div>

                      <h4 className="font-serif-editorial text-base font-semibold text-[#171717] mb-2">
                        Instalação da Bancada em Ilha de Quartzo Calacatta
                      </h4>

                      <p className="text-xs text-[#64748B] leading-relaxed mb-4">
                        Acabamento dos cortes em meia-esquadria 45° impecável. Encaixe perfeito com a marcenaria em lâmina de carvalho natural e teste de vedação hidráulica 100% aprovado.
                      </p>
                    </div>

                    <div>
                      <div className="relative group overflow-hidden rounded-lg border border-[#E5E7EB]">
                        <img
                          src="/demo/bancada.jpg"
                          alt="Bancada de quartzo calacatta instalada na cozinha gourmet"
                          className="h-28 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute bottom-1.5 left-1.5 bg-[#171717]/80 backdrop-blur-xs text-white text-[9px] font-medium px-1.5 py-0.5 rounded">
                          Ilha Gourmet Concluída
                        </span>
                      </div>

                      <div className="mt-3 pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-[11px] text-[#64748B]">
                        <span>Resp: Arq. Lucas Mendes</span>
                        <span className="text-[#047857] font-medium">Acabamento Homologado</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* ABA 2: CRONOGRAMA COM PESOS REAIS */}
            {activeShowcaseTab === "etapas" && (
              <div className="space-y-6">
                
                {/* Cabeçalho do Cronograma Ponderado */}
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div>
                      <span className="text-xs font-semibold text-[#171717]">
                        Progresso Ponderado Real da Obra
                      </span>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Cálculo baseado em pesos matemáticos por complexidade construtiva.
                      </p>
                    </div>
                    <span className="font-mono text-xl font-bold text-[#171717] self-start sm:self-auto">
                      74% Concluído
                    </span>
                  </div>

                  {/* Barra de Progresso Elegante */}
                  <div className="h-2.5 w-full rounded-full bg-[#E5E7EB] overflow-hidden">
                    <div className="h-full bg-[#171717] w-[74%] rounded-full transition-all duration-500" />
                  </div>
                </div>

                {/* Lista de Etapas com Pesos Reais */}
                <div className="space-y-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Etapas Construtivas & Pesos
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    
                    {/* Etapa 1 */}
                    <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#171717]">
                            Demolições & Alvenaria Estrutural
                          </span>
                        </div>
                        <span className="text-[11px] text-[#64748B]">
                          Peso 4 • 100% Concluído • Finalizado em 12/Out
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[#047857] bg-[#ECFDF5] border border-[#A7F3D0] rounded-full px-2 py-0.5 text-[10px] font-medium">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Concluído</span>
                      </div>
                    </div>

                    {/* Etapa 2 */}
                    <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-[#171717]">
                          Instalações Elétricas & Hidráulicas
                        </span>
                        <p className="text-[11px] text-[#64748B]">
                          Peso 3 • 100% Concluído • Finalizado em 04/Nov
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-[#047857] bg-[#ECFDF5] border border-[#A7F3D0] rounded-full px-2 py-0.5 text-[10px] font-medium">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Concluído</span>
                      </div>
                    </div>

                    {/* Etapa 3 */}
                    <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-[#171717]">
                          Marcenaria Nobre & Mobiliário Fixo
                        </span>
                        <p className="text-[11px] text-[#64748B]">
                          Peso 4 • 45% Concluído • Previsão: 28/Nov
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] rounded-full px-2 py-0.5 text-[10px] font-medium">
                        <Clock className="h-3 w-3" />
                        <span>Em Andamento</span>
                      </div>
                    </div>

                    {/* Etapa 4 */}
                    <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-[#171717]">
                          Pintura Especial & Acabamentos Finais
                        </span>
                        <p className="text-[11px] text-[#64748B]">
                          Peso 2 • Fase 5/5 • Aguardando Marcenaria
                        </p>
                      </div>
                      <span className="text-[10px] font-medium text-[#64748B] bg-[#F1F5F9] border border-[#E5E7EB] rounded-full px-2 py-0.5">
                        Próxima Fase
                      </span>
                    </div>

                  </div>
                </div>

              </div>
            )}

            {/* ABA 3: RELATÓRIO EXECUTIVO EM PDF */}
            {activeShowcaseTab === "relatorio" && (
              <div className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-medium text-[#64748B]">
                    <FileText className="h-3.5 w-3.5 text-[#171717]" />
                    <span>Diagramação Oficial @react-pdf/renderer</span>
                  </div>
                  <h4 className="font-serif-editorial text-xl font-normal text-[#171717]">
                    Relatório Executivo de Evolução da Obra
                  </h4>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    Gere documentos executivos em alta definição prontos para impressão ou compartilhamento digital. O documento inclui a logomarca do seu escritório, resumo de avanço ponderado, dados técnicos do projeto e fotos das vistorias em diagramação editorial limpa.
                  </p>
                  <div className="pt-2 flex items-center gap-4 text-xs text-[#64748B]">
                    <span>✓ Resumo Gerencial</span>
                    <span>✓ Logomarca do Escritório</span>
                    <span>✓ Grade Fotográfica</span>
                  </div>
                </div>

                <a
                  href="/api/demo/pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tactile shrink-0 flex items-center gap-2 px-5 py-3 text-xs font-semibold rounded-xl shadow-xs"
                >
                  <FileDown className="h-4 w-4" />
                  <span>Baixar Exemplo Real em PDF</span>
                </a>
              </div>
            )}

          </div>

        </div>
      </div>
    </section>
  );
}
