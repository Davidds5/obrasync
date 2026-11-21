"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface FaqItem {
  question: string;
  answer: string;
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FaqItem[] = [
    {
      question: "Como funciona o cálculo de progresso ponderado da obra?",
      answer:
        "Cada etapa construtiva recebe um peso relativo de 1 a 5 de acordo com a sua complexidade real. O avanço total é a soma proporcional das fases, evitando percentuais irreais.",
    },
    {
      question: "O cliente precisa baixar aplicativo ou criar senha?",
      answer:
        "Não. O proprietário recebe um link exclusivo por WhatsApp ou e-mail e acessa o diário da obra direto no navegador do smartphone, sem necessidade de cadastro ou aplicativo.",
    },
    {
      question: "O sistema funciona no canteiro sem sinal de internet?",
      answer:
        "Sim. O registro de fotos e anotações funciona offline no navegador do celular. Assim que a conexão for restabelecida, tudo é sincronizado automaticamente.",
    },
    {
      question: "Como são gerados os relatórios em PDF?",
      answer:
        "Com um clique você gera um documento diagramado profissionalmente com a logomarca do seu escritório, progresso ponderado e fotos das vistorias da obra.",
    },
  ];

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-16 sm:py-24 scroll-mt-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        
        {/* Título da seção (sem subtítulo, sem pílula, sem ponto final) */}
        <ScrollReveal delay={0}>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-normal tracking-tight text-[#171717] mb-10 sm:mb-12 text-left">
            Perguntas frequentes
          </h2>
        </ScrollReveal>

        {/* Lista de acordeão com abertura suave */}
        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <ScrollReveal key={index} delay={index * 60}>
                <div
                  className="rounded-2xl border border-[#E5E7EB] bg-white shadow-xs overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full flex items-center justify-between p-5 sm:p-6 text-left transition hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B]"
                    aria-expanded={isOpen}
                  >
                    <span className="font-serif-editorial text-base sm:text-lg font-semibold text-[#171717] pr-4">
                      {faq.question}
                    </span>
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F1F5F9] text-[#171717] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen ? "rotate-180 bg-[#171717] text-white border-transparent" : ""
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </div>
                  </button>

                  {/* Abertura e fechamento com animação suave de altura via grid rows */}
                  <div
                    className={`grid transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="min-h-0">
                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 text-xs sm:text-sm text-zinc-600 leading-relaxed border-t border-[#F1F5F9]">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

      </div>
    </section>
  );
}
