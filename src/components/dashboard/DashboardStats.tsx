"use client";

import { TrendingUp, HardHat, Layers } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface DashboardStatsProps {
  projects: any[];
}

export function DashboardStats({ projects }: DashboardStatsProps) {
  const averageProgress =
    projects.length > 0
      ? Math.round(
          projects.reduce((acc, curr) => acc + (curr.progress?.percentage || 0), 0) /
            projects.length
        )
      : 0;

  const inProgressCount = projects.filter((p) => p.status === "IN_PROGRESS").length;

  return (
    <div className="mb-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
      {/* Card Destaque Grande (7 Colunas) */}
      <ScrollReveal delay={0} className="md:col-span-7 flex">
        <div className="w-full bg-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden border border-zinc-200/90 shadow-sm interactive-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-zinc-700">
              <TrendingUp className="h-5 w-5 text-zinc-900" />
              <span className="text-xs font-bold uppercase tracking-wider font-sans-heading text-zinc-600">
                Evolução Ponderada Global
              </span>
            </div>
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-700 border border-zinc-200">
              <AnimatedNumber value={projects.length} duration={350} /> Obra(s) Ativa(s)
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-serif-editorial text-5xl sm:text-6xl font-normal text-zinc-900">
              <AnimatedNumber value={averageProgress} duration={450} suffix="%" />
            </span>
            <span className="text-xs text-zinc-500 font-medium">conclusão média ponderada</span>
          </div>

          <p className="mt-2 text-xs text-zinc-600 max-w-md leading-relaxed">
            Média calculada com base na complexidade e pesos individuais das etapas de todas as suas obras ativas.
          </p>

          {/* Barra de Progresso Tátil com Animação Fluida */}
          <div className="mt-6 pt-4 border-t border-zinc-100">
            <div className="h-3 w-full bg-zinc-100 rounded-full overflow-hidden border border-zinc-200">
              <div
                className="h-full bg-gradient-to-r from-[#18181B] to-zinc-600 rounded-full progress-animated"
                style={{ width: `${averageProgress}%` }}
              />
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Coluna com 2 Cards Menores (5 Colunas) */}
      <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-5">
        {/* Card Menor 1: Em Canteiro */}
        <ScrollReveal delay={80}>
          <div className="bg-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between border border-zinc-200/90 shadow-sm interactive-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-700">
                <HardHat className="h-4 w-4 text-zinc-900" />
                <span className="text-[10px] font-bold uppercase tracking-wider font-sans-heading text-zinc-500">
                  Em Canteiro
                </span>
              </div>
              <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <p className="font-serif-editorial text-3xl font-bold text-zinc-900">
                <AnimatedNumber value={inProgressCount} duration={400} />
              </p>
              <span className="text-xs text-zinc-500">obras em execução</span>
            </div>
          </div>
        </ScrollReveal>

        {/* Card Menor 2: Total Acervo */}
        <ScrollReveal delay={140}>
          <div className="bg-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between border border-zinc-200/90 shadow-sm interactive-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-700">
                <Layers className="h-4 w-4 text-zinc-900" />
                <span className="text-[10px] font-bold uppercase tracking-wider font-sans-heading text-zinc-500">
                  Acervo Completo
                </span>
              </div>
              <span className="text-[10px] font-mono text-zinc-400">UUID Seguro</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <p className="font-serif-editorial text-3xl font-bold text-zinc-900">
                <AnimatedNumber value={projects.length} duration={400} />
              </p>
              <span className="text-xs text-zinc-500">projetos arquivados/ativos</span>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
