import { Cpu, ArrowUpRight } from "lucide-react";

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

export function TechStack() {
  const technologies = [
    { name: "Next.js 16 (App Router)", category: "Frontend & Fullstack", desc: "React 19, Server Components e Turbopack" },
    { name: "TypeScript 5", category: "Tipagem Estrita", desc: "Validação estática de ponta a ponta e zero any" },
    { name: "Prisma 5.22", category: "ORM & Schema", desc: "Client Extensions e isolamento por tenantId" },
    { name: "PostgreSQL / Neon", category: "Banco de Dados", desc: "Armazenamento relacional com isolamento multi-tenant" },
    { name: "JWT Stateless", category: "Autenticação", desc: "Cookies HTTP-Only, tokens revogáveis e BCrypt" },
    { name: "Cloudinary", category: "Armazenamento", desc: "Upload e otimização de fotos das vistorias" },
    { name: "@react-pdf/renderer", category: "Geração de Documentos", desc: "PDFs executivos renderizados no servidor" },
    { name: "Upstash Redis", category: "Performance & Infra", desc: "Rate limiting e proteção contra abuso de APIs" },
    { name: "Tailwind CSS", category: "Design System", desc: "Paleta editorial arquitetônica e física tátil" },
  ];

  return (
    <section id="engenharia" className="border-t border-stone-200/80 bg-stone-50/50 py-20 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1 text-xs font-medium text-stone-700 shadow-xs mb-4">
            <Cpu className="h-3.5 w-3.5 text-[#786452]" />
            <span>Engenharia de Software & Arquitetura</span>
          </div>
          <h2 className="font-serif-editorial text-2xl sm:text-4xl font-normal tracking-tight text-[#141416]">
            Construído por quem entende de código limpo, escalabilidade e produto.
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-stone-600 leading-relaxed">
            O ObraSync foi projetado como um SaaS Multi-Tenant de alto rigor arquitetural, combinando a performance do Next.js 16 com isolamento corporativo de dados, segurança em camadas e resiliência offline.
          </p>
        </div>

        {/* Grid de Tecnologias */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {technologies.map((tech, idx) => (
            <div
              key={idx}
              className="interactive-card card-surface rounded-xl p-4 flex flex-col justify-between bg-white border border-stone-200/80"
            >
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  {tech.category}
                </span>
                <h4 className="mt-1 font-mono text-xs sm:text-sm font-bold text-[#141416]">
                  {tech.name}
                </h4>
                <p className="mt-1.5 text-[11px] text-stone-500 leading-snug">
                  {tech.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Card do Desenvolvedor / Contato para Recrutadores */}
        <div className="mt-10 card-surface rounded-2xl sm:rounded-3xl p-6 sm:p-8 bg-white border border-stone-200/90 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#18181B] text-white font-serif-editorial text-2xl font-bold shadow-xs">
              DS
            </div>
            <div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h3 className="font-serif-editorial text-xl font-bold text-[#141416]">
                  David Silva
                </h3>
                <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-bold text-stone-600 border border-stone-200">
                  Full Stack Engineer
                </span>
              </div>
              <p className="mt-1 text-xs text-stone-500 max-w-lg leading-relaxed">
                Especialista em ecossistemas Next.js 16, TypeScript, Spring Boot 3 e sistemas multi-tenant. Desenvolvedor e arquiteto de software responsável pela concepção, segurança e engenharia do ObraSync.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://github.com/Davidds5"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary-tactile flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold"
            >
              <GithubIcon className="h-4 w-4" />
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3 text-stone-400" />
            </a>
            <a
              href="https://www.linkedin.com/in/daviddsilvadev/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tactile flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm"
            >
              <LinkedinIcon className="h-4 w-4" />
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3 w-3 text-stone-300" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
