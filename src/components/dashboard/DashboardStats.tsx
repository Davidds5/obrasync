"use client";

import { TrendingUp, HardHat, Layers } from "lucide-react";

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
      <div className="md:col-span-7 card-surface rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-stone-700">
            <TrendingUp className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider font-sans-heading">
              Evolução Ponderada Global
            </span>
          </div>
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-700 border border-stone-200">
            {projects.length} Obra(s) Ativa(s)
          </span>
        </div>

        <div className="mt-5 flex items-baseline gap-3">
          <span className="font-serif-editorial text-5xl sm:text-6xl font-normal text-[#141416]">
            {averageProgress}%
          </span>
          <span className="text-xs text-stone-500 font-medium">conclusão média ponderada</span>
        </div>

        <p className="mt-2 text-xs text-stone-600 max-w-md leading-relaxed">
          Média calculada com base na complexidade e pesos individuais das etapas de todas as suas obras ativas.
        </p>

        {/* Barra de Progresso Tátil */}
        <div className="mt-6 pt-4 border-t border-stone-100">
          <div className="h-3 w-full bg-stone-100 rounded-full overflow-hidden border border-stone-200/60">
            <div
              className="h-full bg-gradient-to-r from-[#18181B] to-[#786452] rounded-full transition-all duration-700"
              style={{ width: `${averageProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Coluna com 2 Cards Menores (5 Colunas) */}
      <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-5">
        {/* Card Menor 1: Em Canteiro */}
        <div className="interactive-card card-surface rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-stone-700">
              <HardHat className="h-4 w-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider font-sans-heading">
                Em Canteiro
              </span>
            </div>
            <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="font-serif-editorial text-3xl font-bold text-[#141416]">
              {inProgressCount}
            </p>
            <span className="text-xs text-stone-500">obras em execução</span>
          </div>
        </div>

        {/* Card Menor 2: Total Acervo */}
        <div className="interactive-card card-surface rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-stone-700">
              <Layers className="h-4 w-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider font-sans-heading">
                Acervo Completo
              </span>
            </div>
            <span className="text-[10px] font-mono text-stone-400">UUID Seguro</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="font-serif-editorial text-3xl font-bold text-[#141416]">
              {projects.length}
            </p>
            <span className="text-xs text-stone-500">projetos arquivados/ativos</span>
          </div>
        </div>
      </div>
    </div>
  );
}
