import {
  Layers,
  Camera,
  Smartphone,
  FileDown,
} from "lucide-react";

export function Features() {
  const features = [
    {
      icon: Camera,
      title: "Diário Fotográfico de Visitas Técnicas",
      description:
        "Elimine centenas de fotos perdidas no WhatsApp. Registre a evolução da obra com fotos em alta resolução organizadas por visita e ambiente, com notas técnicas e controle de visibilidade.",
      tag: "Alta Definição",
    },
    {
      icon: Layers,
      title: "Cronograma com Pesos Reais",
      description:
        "Instalar acabamentos não consome o mesmo tempo de erguer a superestrutura. O cálculo ponderado atribui pesos matemáticos reais por etapa, gerando um avanço honesto e confiável.",
      tag: "Precisão Construtiva",
    },
    {
      icon: Smartphone,
      title: "Portal do Cliente via Magic Link",
      description:
        "Zero atrito. O proprietário não precisa baixar aplicativos nem memorizar senhas. Com um token único enviado pelo WhatsApp, ele acessa uma revista digital exclusiva da obra.",
      tag: "Zero Fricção",
    },
    {
      icon: FileDown,
      title: "Relatórios Executivos em PDF",
      description:
        "Documentação oficial pronta em 1 clique. Relatórios executivos diagramados com a logomarca do seu escritório, resumo de avanço, status das fases e fotos das últimas vistorias.",
      tag: "1 Clique",
    },
  ];

  return (
    <section id="recursos" className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-20 sm:py-24 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        
        {/* Cabeçalho */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-wider text-[#64748B] font-semibold">
            Recursos Essenciais
          </span>
          <h2 className="font-serif-editorial mt-3 text-3xl sm:text-4xl font-normal tracking-tight text-[#171717]">
            Desenhado para o rigor e a estética da sua arquitetura.
          </h2>
          <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
            Ferramentas pensadas para o arquiteto ter controle absoluto do canteiro e o cliente ter tranquilidade.
          </p>
        </div>

        {/* Grade de Recursos */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-7 sm:p-8 flex flex-col justify-between shadow-xs hover:border-neutral-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#171717] border border-[#E5E7EB]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-[#F1F5F9] border border-[#E5E7EB] px-2.5 py-0.5 text-[11px] font-medium text-[#64748B]">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="font-serif-editorial text-lg sm:text-xl font-semibold text-[#171717]">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
