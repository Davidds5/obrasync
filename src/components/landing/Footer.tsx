import Link from "next/link";
import { Compass, ExternalLink } from "lucide-react";
import { DPO_CONTACT_EMAIL } from "@/lib/legal";

export function Footer() {
  return (
    <footer className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-12 text-xs text-zinc-600">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#E5E7EB]">
          
          {/* Coluna 1: Logo + 1 linha de descrição */}
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#18181B] text-white shadow-xs">
                <Compass className="h-4 w-4" />
              </div>
              <span className="font-serif-editorial text-lg font-semibold tracking-tight text-[#171717]">
                Obra<span className="font-sans font-normal text-[#64748B]">Sync</span>
              </span>
            </div>
            <p className="text-xs text-zinc-600 max-w-md">
              Acompanhamento de obras com fotos por ambiente, cronograma com peso real e relatórios executivos em PDF com a sua marca.
            </p>
          </div>

          {/* Coluna 2: Demonstração */}
          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#171717]">
              Demonstração
            </h3>
            <ul className="space-y-2 text-xs text-zinc-600">
              <li>
                <Link
                  href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
                  className="hover:text-[#171717] transition-colors inline-flex items-center gap-1"
                >
                  <span>Ver portal de exemplo</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Coluna 3: Privacidade & LGPD */}
          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#171717]">
              Privacidade & Termos
            </h3>
            <ul className="space-y-2 text-xs text-zinc-600">
              <li>
                <Link href="/privacidade" className="hover:text-[#171717] transition-colors">
                  Política de privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos" className="hover:text-[#171717] transition-colors">
                  Termos de uso
                </Link>
              </li>
              <li className="text-[11px] text-zinc-500 pt-0.5">
                Encarregado (DPO):{" "}
                <a href={`mailto:${DPO_CONTACT_EMAIL}`} className="underline hover:text-[#171717]">
                  {DPO_CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Linha final simples com copyright */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© 2026 ObraSync</p>
          <div className="flex items-center gap-4">
            <Link href="/privacidade" className="hover:text-[#171717] transition-colors">
              Privacidade
            </Link>
            <span>•</span>
            <Link href="/termos" className="hover:text-[#171717] transition-colors">
              Termos
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
