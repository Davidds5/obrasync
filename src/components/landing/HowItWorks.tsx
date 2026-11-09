import { ClipboardList, Camera, Send } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: ClipboardList,
      title: "Cadastre a Obra & Cronograma",
      description:
        "Defina as etapas construtivas atribuindo pesos reais para cada fase (ex: fundação, alvenaria, instalações, acabamentos). O cálculo ponderado evita percentuais mentirosos.",
    },
    {
      number: "02",
      icon: Camera,
      title: "Registre Vistorias no Canteiro",
      description:
        "Tire fotos em alta definição diretamente do smartphone na visita à obra. Registre notas técnicas e decida o que fica visível para o cliente ou reservado para a equipe.",
    },
    {
      number: "03",
      icon: Send,
      title: "Compartilhe o Magic Link",
      description:
        "Envie o link exclusivo pelo WhatsApp. O proprietário abre no celular instantaneamente, sem precisar baixar app nem memorizar senhas, vendo a evolução com orgulho e clareza.",
    },
  ];

  return (
    <section id="como-funciona" className="border-t border-zinc-200/80 bg-gradient-to-b from-transparent via-zinc-100/50 to-zinc-100/80 py-20 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 font-bold font-sans-heading">
            Metodologia em 3 Passos
          </span>
          <h2 className="font-serif-editorial mt-3 text-2xl sm:text-4xl font-normal tracking-tight text-[#141416]">
            Como o ObraSync transforma a relação com seus clientes.
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-zinc-600">
            Processo ágil desenhado especificamente para o ritmo dinâmico de escritórios de arquitetura e visitas de campo.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="interactive-card bg-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between relative border border-zinc-200/90 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.05)]"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-100 text-[#141416] border border-zinc-200/80">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-2xl font-bold text-zinc-300">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="font-serif-editorial text-xl font-bold text-[#141416]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-xs text-zinc-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-zinc-100 flex items-center text-[11px] font-semibold text-zinc-500">
                  Passo {step.number} de 03
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
