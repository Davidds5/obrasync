import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface CtaFinalProps {
  onOpenRegister: () => void;
}

export function CtaFinal({ onOpenRegister }: CtaFinalProps) {
  return (
    <section className="border-t border-[#E5E7EB] bg-white py-16 sm:py-24 text-center">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <ScrollReveal delay={0}>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[#171717] leading-tight max-w-2xl mx-auto">
            Comece com a sua próxima obra
          </h2>
        </ScrollReveal>

        <ScrollReveal delay={80}>
          <div className="mt-8 flex justify-center">
            <button
              onClick={onOpenRegister}
              className="btn-tactile inline-flex items-center justify-center rounded-xl px-7 py-3.5 text-sm font-semibold shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-2"
            >
              Criar conta grátis
            </button>
          </div>

          <p className="mt-4 text-xs text-zinc-500">
            Sem cartão de crédito. 1 obra ativa grátis.
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
