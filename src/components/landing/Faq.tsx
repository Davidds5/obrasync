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
        "Não! Desenvolvemos o sistema com foco em zero fricção. O proprietário recebe um Magic Link seguro por WhatsApp ou e-mail. Ao clicar, o navegador do celular abre uma revista digital moderna com fotos em alta definição, cronograma e relatórios, sem necessidade de cadastros ou downloads.",
    },
    {
      question: "O sistema funciona no canteiro de obras sem sinal de celular (offline)?",
      answer:
        "Sim! O ObraSync conta com arquitetura PWA (Progressive Web App) e banco local IndexedDB. Durante vistorias técnicas em subsolos ou regiões com instabilidade de rede 4G, você continua registrando notas e tirando fotos. Assim que a conexão for restabelecida, o sistema sincroniza os dados automaticamente.",
    },
    {
      question: "Como são gerados e customizados os relatórios executivos em PDF?",
      answer:
        "Utilizamos o motor @react-pdf/renderer diretamente no servidor Next.js. O sistema extrai as métricas de avanço, datas previstas versus reais e as últimas vistorias fotográficas aprovadas, compilando tudo em um documento editorial com a logomarca e identidade visual do seu escritório em 1 clique.",
    },
    {
      question: "Este é um projeto real em produção? Posso criar minha conta e testar agora?",
      answer:
        "Sim! O ObraSync está hospedado em produção no Render conectado ao banco PostgreSQL, com migrations do Prisma e segurança ativa. Você pode cadastrar seu escritório gratuitamente agora mesmo ou explorar a demonstração ao vivo do Portal do Cliente.",
    },
  ];

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="border-t border-[rgba(45,25,15,0.1)] bg-[#FAF7F2] py-20 scroll-mt-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#856E64] font-bold font-sans-heading">
            Tire Suas Dúvidas
          </span>
          <h2 className="font-serif-editorial mt-3 text-2xl sm:text-4xl font-normal tracking-tight text-[#1F140E]">
            Perguntas Frequentes sobre a Plataforma
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-[#5C453B]">
            Respostas diretas e transparentes sobre arquitetura técnica, metodologia e uso prático no dia a dia.
          </p>
        </div>

        <div className="mt-12 space-y-3.5">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="card-surface rounded-2xl border border-[rgba(45,25,15,0.1)] bg-white overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between p-5 sm:p-6 text-left transition hover:bg-[#FAF7F2]"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif-editorial text-sm sm:text-base font-bold text-[#1F140E] pr-4">
                    {faq.question}
                  </span>
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FAF7F2] border border-[rgba(45,25,15,0.1)] text-[#C85A17] transition-transform duration-200 ${
                      isOpen ? "rotate-180 bg-[#C85A17]/10" : ""
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 text-xs sm:text-sm text-[#5C453B] leading-relaxed border-t border-[rgba(45,25,15,0.06)]">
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
