import Image from "next/image";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function Features() {
  const steps = [
    {
      number: "1",
      title: "Cadastre a obra",
      description: "Defina as etapas e o peso de cada uma.",
    },
    {
      number: "2",
      title: "Registre a visita",
      description: "Tire fotos no canteiro e escolha o que o cliente vê.",
    },
    {
      number: "3",
      title: "Envie o link",
      description: "O cliente abre no celular, sem app e sem senha.",
    },
  ];

  return (
    <section id="recursos" className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-16 sm:py-24 scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        
        {/* Título da seção (serifada, 1 linha, sem ponto final) */}
        <ScrollReveal delay={0}>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl lg:text-[2.6rem] font-normal tracking-tight text-[#171717] mb-12 sm:mb-16 text-left">
            Do canteiro ao cliente em 3 passos
          </h2>
        </ScrollReveal>

        {/* Layout: lista de passos à esquerda e imagem real à direita no desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          
          {/* Coluna da esquerda: lista de 3 passos */}
          <div className="lg:col-span-7 space-y-8 text-left">
            <div className="space-y-6 sm:space-y-8">
              {steps.map((step, index) => (
                <ScrollReveal key={step.number} delay={index * 80}>
                  <div className="flex items-start gap-4 sm:gap-5">
                    <span className="font-mono text-xl sm:text-2xl font-bold text-zinc-400 shrink-0 w-6 pt-0.5">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-[#171717]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>

            {/* Linha discreta com os dois recursos extras */}
            <ScrollReveal delay={240}>
              <div className="pt-6 border-t border-[#E5E7EB] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                  Cronograma com peso real
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                  Relatório em PDF com a sua marca
                </span>
              </div>
            </ScrollReveal>
          </div>

          {/* Coluna da direita: imagem real de obra com dimensões definidas e sem layout shift */}
          <div className="lg:col-span-5 w-full">
            <ScrollReveal delay={160}>
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#E5E7EB] bg-white shadow-xs interactive-card">
                <Image
                  src="/demo/teto.jpg"
                  alt="Acompanhamento técnico de obra e vistoria de acabamento de forro"
                  width={560}
                  height={420}
                  className="h-full w-full object-cover"
                />
              </div>
            </ScrollReveal>
          </div>

        </div>

      </div>
    </section>
  );
}
