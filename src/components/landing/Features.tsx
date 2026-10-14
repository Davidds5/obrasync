import {
  Layers,
  Camera,
  Smartphone,
  FileDown,
  WifiOff,
  ShieldCheck,
} from "lucide-react";

export function Features() {
  const features = [
    {
      icon: Layers,
      title: "Cronograma Ponderado Real",
      description:
        "Instalar acabamentos não consome o mesmo tempo de erguer a superestrutura. O motor de cálculo ponderado distribui pesos matemáticos por etapa, gerando um avanço real confiável.",
      tag: "Precisão Construtiva",
    },
    {
      icon: Camera,
      title: "Diário de Obra Visual",
      description:
        "Uma revista digital da evolução da obra. Anexe fotos em alta resolução, registre anotações técnicas e controle a privacidade de cada nota com separação entre equipe e cliente.",
      tag: "Alta Resolução",
    },
    {
      icon: Smartphone,
      title: "Magic Link para o Cliente",
      description:
        "Zero atrito. O cliente não precisa baixar apps, lembrar logins ou recuperar senhas. Com um token único enviado pelo WhatsApp, ele acessa o portal em qualquer dispositivo móvel.",
      tag: "Experiência Fluida",
    },
    {
      icon: FileDown,
      title: "Relatórios Executivos em PDF",
      description:
        "Documentação oficial pronta em 1 clique. Relatórios diagramados profissionalmente com logomarca do seu escritório, resumo gerencial, status das fases e fotos das últimas vistorias.",
      tag: "@react-pdf/renderer",
    },
    {
      icon: WifiOff,
      title: "Modo Canteiro Offline (PWA)",
      description:
        "Trabalhe mesmo no subsolo ou em áreas remotas sem sinal de celular. Registre notas e fotos offline com armazenamento local no navegador que sincroniza sozinho ao recuperar a rede.",
      tag: "IndexedDB + Service Worker",
    },
    {
      icon: ShieldCheck,
      title: "Multi-Tenant & Segurança Corporativa",
      description:
        "Cada escritório possui um workspace isolado (tenantId) com controle granular de acessos (Owner, Staff, Client), autenticação stateless JWT e hash de senhas via BCrypt.",
      tag: "Isolamento Estrito",
    },
  ];

  return (
    <section id="recursos" className="border-t border-[rgba(45,25,15,0.1)] bg-white py-20 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#856E64] font-bold font-sans-heading">
            Recursos Construídos para a Realidade da Obra
          </span>
          <h2 className="font-serif-editorial mt-3 text-2xl sm:text-4xl font-normal tracking-tight text-[#1F140E]">
            Engenharia robusta por trás de uma experiência elegante.
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-[#5C453B]">
            Ferramentas pensadas para o arquiteto ter autoridade técnica e o cliente ter tranquilidade absoluta.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="interactive-card card-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C85A17]/10 text-[#C85A17]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-[#F7F3EE] border border-[rgba(45,25,15,0.1)] px-2.5 py-0.5 text-[10px] font-bold text-[#856E64]">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="font-serif-editorial text-lg sm:text-xl font-bold text-[#1F140E]">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-xs text-[#5C453B] leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-[rgba(45,25,15,0.08)] text-[11px] font-bold text-[#C85A17] flex items-center justify-between">
                  <span>Funcionalidade Ativa</span>
                  <span>✓</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
