import { Star } from "lucide-react";
import { testimonials } from "@/data/testimonials";

export function Testimonials() {
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    <section id="depoimentos" className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-20 sm:py-24 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-wider text-[#64748B] font-semibold">
            Casos de Sucesso & Experiências Reais
          </span>
          <h2 className="font-serif-editorial mt-3 text-3xl sm:text-4xl font-normal tracking-tight text-[#171717]">
            Aprovado por quem projeta, executa e financia a obra.
          </h2>
          <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
            Veja como a clareza nas vistorias e o Magic Link transformam a comunicação entre escritório e proprietários.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-7 flex flex-col justify-between shadow-xs hover:border-neutral-300 transition-colors"
            >
              <div>
                {/* Estrelas */}
                <div className="flex items-center gap-1 text-[#171717] mb-3.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-[#171717]" />
                  ))}
                </div>

                {/* Destaque */}
                <h4 className="font-serif-editorial text-base sm:text-lg font-semibold text-[#171717] mb-2.5">
                  &ldquo;{t.highlight}&rdquo;
                </h4>

                {/* Depoimento */}
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  {t.content}
                </p>
              </div>

              {/* Autor */}
              <div className="mt-6 pt-4 border-t border-[#F1F5F9] flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white font-semibold text-xs shadow-xs ${t.avatarBg}`}
                >
                  {t.avatarInitials}
                </div>
                <div>
                  <h5 className="font-sans text-xs font-semibold text-[#171717]">
                    {t.name}
                  </h5>
                  <p className="text-[11px] text-[#64748B]">
                    {t.role} • {t.office}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
