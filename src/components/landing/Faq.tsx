"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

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
        "Diferente de sistemas que calculam uma média simples (onde pintar uma parede conta o mesmo que executar as fundações), no ObraSync cada etapa construtiva recebe um peso relativo (de 1 a 5). O avanço total é a soma do progresso ponderado de todas as fases, refletindo com honestidade matemática a complexidade real da obra.",
    },
    {
      question: "O cliente final precisa baixar algum aplicativo ou criar login e senha?",
      answer:
        "Não. Desenvolvemos o sistema com foco em zero atrito. O proprietário recebe um Magic Link seguro por WhatsApp ou e-mail. Ao clicar, o navegador do celular abre uma revista digital moderna com fotos em alta definição, cronograma e relatórios, sem necessidade de cadastros ou downloads de apps.",
    },
    {
      question: "O sistema funciona no canteiro de obras mesmo sem sinal de celular?",
      answer:
        "Sim. O ObraSync armazena as fotos e notas de vistoria localmente no seu dispositivo. Mesmo em subsolos ou áreas remotas com instabilidade de rede, você continua registrando o canteiro. Assim que recuperar a conexão, o sistema sincroniza tudo automaticamente.",
    },
    {
      question: "Como são gerados e customizados os relatórios executivos em PDF?",
      answer:
        "Com 1 clique, o sistema compila os dados da obra, as métricas de avanço e as fotos das últimas vistorias aprovadas em um documento executivo diagramado profissionalmente com a logomarca do seu escritório, pronto para envio ou arquivamento.",
    },
    {
      question: "Posso criar uma conta e começar a usar hoje mesmo?",
      answer:
        "Sim. O cadastro leva menos de 60 segundos e não exige cartão de crédito. Você já inicia com 1 obra ativa inclusa para testar no seu próximo canteiro.",
    },
  ];

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-20 sm:py-24 scroll-mt-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        
        {/* Cabeçalho */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-wider text-[#64748B] font-semibold">
            Tire Suas Dúvidas
          </span>
          <h2 className="font-serif-editorial mt-3 text-3xl sm:text-4xl font-normal tracking-tight text-[#171717]">
            Perguntas Frequentes
          </h2>
          <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
            Respostas diretas sobre o funcionamento prático da plataforma no dia a dia do seu escritório.
          </p>
        </div>

        {/* Lista de Acordeão */}
        <div className="mt-12 space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="rounded-2xl border border-[#E5E7EB] bg-white shadow-xs overflow-hidden transition-colors"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between p-5 sm:p-6 text-left transition hover:bg-[#F8FAFC]"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif-editorial text-sm sm:text-base font-semibold text-[#171717] pr-4">
                    {faq.question}
                  </span>
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F1F5F9] text-[#171717] transition-transform duration-200 ${
                      isOpen ? "rotate-180 bg-[#171717] text-white border-transparent" : ""
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 text-xs sm:text-sm text-[#64748B] leading-relaxed border-t border-[#F1F5F9]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
