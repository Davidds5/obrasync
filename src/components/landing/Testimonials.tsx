import { Star } from "lucide-react";
import { testimonials } from "@/data/testimonials";

export function Testimonials() {
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    <section id="depoimentos" className="border-t border-[rgba(45,25,15,0.1)] bg-white py-20 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#856E64] font-bold font-sans-heading">
            Casos de Sucesso & Experiências Reais
          </span>
          <h2 className="font-serif-editorial mt-3 text-2xl sm:text-4xl font-normal tracking-tight text-[#1F140E]">
            Aprovado por quem projeta, executa e financia a obra.
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-[#5C453B]">
            Veja como a clareza nas vistorias e o Magic Link transformam a comunicação entre escritório e proprietários.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="interactive-card card-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between border border-[rgba(45,25,15,0.12)] bg-[#FAF7F2]"
            >
              <div>
                {/* Estrelas */}
                <div className="flex items-center gap-1 text-amber-500 mb-3.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-500" />
                  ))}
                </div>

                {/* Destaque */}
                <h4 className="font-serif-editorial text-base sm:text-lg font-bold text-[#1F140E] mb-2.5">
                  &ldquo;{t.highlight}&rdquo;
                </h4>

                {/* Depoimento */}
                <p className="text-xs text-[#5C453B] leading-relaxed">
                  {t.content}
                </p>
              </div>

              {/* Autor */}
              <div className="mt-6 pt-4 border-t border-[rgba(45,25,15,0.08)] flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white font-bold text-xs shadow-sm ${t.avatarBg}`}
                >
                  {t.avatarInitials}
                </div>
                <div>
                  <h5 className="font-heading text-xs font-bold text-[#1F140E]">
                    {t.name}
                  </h5>
                  <p className="text-[11px] text-[#856E64]">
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
