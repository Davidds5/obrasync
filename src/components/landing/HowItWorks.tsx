import { ClipboardList, Camera, Send } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: ClipboardList,
      title: "Cadastre a Obra & Cronograma",
      description:
        "Defina as etapas construtivas atribuindo pesos reais para cada fase (ex: fundação, alvenaria, instalações, acabamentos). O cálculo ponderado evita percentuais distorcidos.",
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
        "Envie o link exclusivo pelo WhatsApp. O proprietário abre no celular instantaneamente, sem precisar baixar aplicativo nem memorizar senhas, acompanhando tudo com orgulho e clareza.",
    },
  ];

  return (
    <section id="como-funciona" className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-20 sm:py-24 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        
        {/* Cabeçalho da Seção */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-wider text-[#64748B] font-semibold">
            Metodologia em 3 Passos
          </span>
          <h2 className="font-serif-editorial mt-3 text-3xl sm:text-4xl font-normal tracking-tight text-[#171717]">
            Como o ObraSync transforma a relação com seus clientes.
          </h2>
          <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
            Processo ágil desenhado especificamente para o ritmo dinâmico de escritórios de arquitetura e visitas de campo.
          </p>
        </div>

        {/* Grade de Passos */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-7 flex flex-col justify-between shadow-xs hover:border-neutral-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#171717] border border-[#E5E7EB]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xl font-bold text-[#94A3B8]">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="font-serif-editorial text-lg font-semibold text-[#171717]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-[#F1F5F9] flex items-center text-xs font-medium text-[#64748B]">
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
