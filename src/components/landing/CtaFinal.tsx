import Link from "next/link";
import { ArrowRight, Eye } from "lucide-react";

interface CtaFinalProps {
  onOpenRegister: () => void;
}

export function CtaFinal({ onOpenRegister }: CtaFinalProps) {
  return (
    <section className="border-t border-[#E5E7EB] bg-white py-20 sm:py-24 relative overflow-hidden">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
        
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 py-1.5 text-xs font-medium text-[#64748B] shadow-xs mb-6">
          <span className="h-1.5 w-1.5 rounded-full bg-[#171717]" />
          <span>Comece em Menos de 60 Segundos</span>
        </div>

        <h2 className="font-serif-editorial text-3xl sm:text-5xl font-normal tracking-tight text-[#171717] leading-tight max-w-2xl mx-auto">
          Pronto para elevar o padrão do seu escritório na próxima vistoria?
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-[#64748B] leading-relaxed">
          Surpreenda seus clientes com um portal de acompanhamento moderno, fotos organizadas e relatórios impecáveis. Sem complicação, sem cartão de crédito.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <button
            onClick={onOpenRegister}
            className="btn-tactile w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold shadow-xs"
          >
            <span>Cadastrar Escritório Gratuitamente</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
            className="btn-secondary-tactile w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
          >
            <Eye className="h-4 w-4 text-[#64748B]" />
            <span>Ver Portal Demo</span>
          </Link>
        </div>

        <p className="mt-5 text-xs text-[#64748B]">
          Sem cartão de crédito • 1 obra ativa inclusa grátis • Configuração em 60 segundos
        </p>

      </div>
    </section>
  );
}
