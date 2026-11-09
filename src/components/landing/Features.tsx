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
    <section id="recursos" className="border-t border-zinc-200/80 bg-gradient-to-b from-zinc-100/80 via-zinc-200/40 to-zinc-100/60 py-20 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 font-bold font-sans-heading">
            Recursos Essenciais
          </span>
          <h2 className="font-serif-editorial mt-3 text-2xl sm:text-4xl font-normal tracking-tight text-[#141416]">
            Desenhado para o rigor e a estética da sua arquitetura.
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-zinc-600">
            Ferramentas pensadas para o arquiteto ter controle absoluto do canteiro e o cliente ter tranquilidade.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="interactive-card bg-white rounded-2xl p-7 sm:p-8 flex flex-col justify-between border border-zinc-200/90 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-100 text-[#141416] border border-zinc-200/80">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-zinc-100 border border-zinc-200 px-3 py-1 text-[10px] font-bold text-zinc-600">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="font-serif-editorial text-xl font-bold text-[#141416]">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-zinc-600 leading-relaxed">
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
