import Link from "next/link";
import { ArrowRight, Eye, Sparkles } from "lucide-react";

interface CtaFinalProps {
  onOpenRegister: () => void;
}

export function CtaFinal({ onOpenRegister }: CtaFinalProps) {
  return (
    <section className="border-t border-[rgba(45,25,15,0.1)] bg-white py-20 relative overflow-hidden">
      {/* Luz ambiente terrosa de fundo */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#C85A17]/10 blur-3xl pointer-events-none -z-10" />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(200,90,23,0.3)] bg-[#FAF7F2] px-3.5 py-1 text-xs font-bold text-[#C85A17] shadow-sm mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Comece em Menos de 60 Segundos</span>
        </div>

        <h2 className="font-serif-editorial text-3xl sm:text-5xl font-normal tracking-tight text-[#1F140E] leading-tight">
          Pronto para elevar o padrão do seu escritório na próxima vistoria?
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-xs sm:text-sm text-[#5C453B] leading-relaxed">
          Surpreenda seus clientes com um portal de acompanhamento moderno, fotos organizadas e relatórios impecáveis. Sem complicação, sem cartão de crédito.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <button
            onClick={onOpenRegister}
            className="btn-tactile w-full sm:w-auto flex items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 text-xs sm:text-sm font-bold shadow-md"
          >
            <span>Cadastrar Escritório Gratuitamente</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
            className="btn-secondary-tactile w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-xs sm:text-sm font-bold"
          >
            <Eye className="h-4 w-4 text-[#C85A17]" />
            <span>Ver Portal do Cliente Demo</span>
          </Link>
        </div>

        <p className="mt-5 text-[11px] text-[#856E64]">
          1 obra ativa inclusa no plano gratuito • Cancele quando quiser • Acesso imediato
        </p>
      </div>
    </section>
  );
}
