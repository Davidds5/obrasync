import Link from "next/link";
import { Compass, ExternalLink, ShieldCheck } from "lucide-react";
import { DPO_CONTACT_EMAIL } from "@/lib/legal";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" width="16" height="16">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" width="16" height="16">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28z" />
    </svg>
  );
}

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[rgba(45,25,15,0.12)] bg-[#F7F3EE] py-12 text-xs text-[#856E64]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[rgba(45,25,15,0.08)]">
          {/* Coluna 1: Marca & Descrição */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#C85A17] text-[#FAF6F0] shadow-sm">
                <Compass className="h-4 w-4" />
              </div>
              <span className="font-serif-editorial text-lg font-bold tracking-tight text-[#1F140E]">
                Obra<span className="text-[#C85A17]">Sync</span>
              </span>
            </div>
            <p className="text-xs text-[#5C453B] leading-relaxed">
              Plataforma SaaS Multi-Tenant criada para arquitetos e construtoras gerenciarem cronogramas com pesos reais e diário fotográfico transparente.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com/Davidds5"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#5C453B] hover:text-[#C85A17] transition-colors p-1"
                aria-label="GitHub de David Silva"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
              <a
                href="https://www.linkedin.com/in/david-silva-17b2882bb"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#5C453B] hover:text-[#C85A17] transition-colors p-1"
                aria-label="LinkedIn de David Silva"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Coluna 2: Navegação Rápida */}
          <div className="space-y-2.5">
            <h5 className="font-heading text-xs font-bold uppercase tracking-wider text-[#1F140E]">
              Navegação
            </h5>
            <ul className="space-y-2 text-xs text-[#5C453B]">
              <li>
                <a href="#como-funciona" className="hover:text-[#C85A17] transition-colors">
                  Como Funciona
                </a>
              </li>
              <li>
                <a href="#recursos" className="hover:text-[#C85A17] transition-colors">
                  Recursos
                </a>
              </li>
              <li>
                <a href="#engenharia" className="hover:text-[#C85A17] transition-colors">
                  Engenharia & Stack
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#C85A17] transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Coluna 3: Demonstração & Recursos */}
          <div className="space-y-2.5">
            <h5 className="font-heading text-xs font-bold uppercase tracking-wider text-[#1F140E]">
              Demonstração
            </h5>
            <ul className="space-y-2 text-xs text-[#5C453B]">
              <li>
                <Link
                  href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
                  className="hover:text-[#C85A17] transition-colors flex items-center gap-1"
                >
                  <span>Portal do Cliente Demo</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </li>
              <li>
                <a
                  href="/api/demo/pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C85A17] transition-colors flex items-center gap-1"
                >
                  <span>Relatório Executivo PDF</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <span className="text-[11px] text-[#856E64]">
                  Hospedagem: Render Cloud
                </span>
              </li>
            </ul>
          </div>

          {/* Coluna 4: Privacidade & Legal (LGPD) */}
          <div className="space-y-2.5">
            <h5 className="font-heading text-xs font-bold uppercase tracking-wider text-[#1F140E] flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C85A17]" />
              <span>Privacidade & LGPD</span>
            </h5>
            <ul className="space-y-2 text-xs text-[#5C453B]">
              <li>
                <Link href="/privacidade" className="hover:text-[#C85A17] transition-colors">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos" className="hover:text-[#C85A17] transition-colors">
                  Termos de Uso
                </Link>
              </li>
              <li className="text-[11px] text-[#856E64] pt-1 leading-snug">
                Encarregado (DPO):<br />
                <a href={`mailto:${DPO_CONTACT_EMAIL}`} className="underline hover:text-[#C85A17]">
                  {DPO_CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Linha Final de Copyright */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#856E64]">
          <p>© {currentYear} ObraSync. Desenvolvido por David Silva (@Davidds5).</p>
          <div className="flex items-center gap-4">
            <Link href="/privacidade" className="hover:text-[#C85A17] transition-colors underline">
              Privacidade
            </Link>
            <Link href="/termos" className="hover:text-[#C85A17] transition-colors underline">
              Termos
            </Link>
            <span>•</span>
            <span>Next.js 16 • React 19 • PostgreSQL</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
