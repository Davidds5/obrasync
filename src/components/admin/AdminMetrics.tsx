"use client";

import { Activity, Building2, HardHat, Users, RefreshCw } from "lucide-react";

interface AdminMetricsProps {
  metrics: {
    tenants: {
      total: number;
      active: number;
      trial: number;
      blocked: number;
    };
    projects: {
      total: number;
      active: number;
    };
    clients: {
      totalInvites: number;
    };
    totalAccessLast30Days: number;
  } | null;
  loading: boolean;
  onRefresh: () => void;
}

export function AdminMetrics({ metrics, loading, onRefresh }: AdminMetricsProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#1F140E] flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#C85A17]" />
            <span>Visão Geral da Plataforma</span>
          </h2>
          <p className="text-xs text-[#856E64]">Métricas consolidadas em tempo real de todos os escritórios</p>
        </div>
        <button
          onClick={onRefresh}
          className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-[#C85A17]" : "text-[#856E64]"}`} />
          <span>Atualizar</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Escritórios */}
        <div className="card-surface interactive-card flex flex-col justify-between rounded-3xl p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C85A17]">
                Escritórios
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#EDE4D8] text-[#C85A17]">
                <Building2 className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-serif-editorial font-bold text-[#1F140E] leading-none tabular-nums">
                {metrics?.tenants.total || 0}
              </span>
              <span className="text-xs font-semibold text-[#856E64]">cadastrado(s)</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-[rgba(45,25,15,0.08)]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF7EE] px-2.5 py-0.5 text-[10px] font-bold text-[#15803D] border border-[rgba(21,128,61,0.25)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
              {metrics?.tenants.active || 0} PRO
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EDE4D8] px-2.5 py-0.5 text-[10px] font-bold text-[#C85A17] border border-[rgba(200,90,23,0.3)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C85A17]" />
              {metrics?.tenants.trial || 0} Teste
            </span>
            {(metrics?.tenants.blocked || 0) > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FDECEC] px-2.5 py-0.5 text-[10px] font-bold text-[#DC2626] border border-[rgba(220,38,38,0.25)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                {metrics?.tenants.blocked} Bloq.
              </span>
            )}
          </div>
        </div>

        {/* Card 2: Obras */}
        <div className="card-surface interactive-card flex flex-col justify-between rounded-3xl p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C85A17]">
                Obras em Andamento
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#EDE4D8] text-[#C85A17]">
                <HardHat className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-serif-editorial font-bold text-[#1F140E] leading-none tabular-nums">
                {metrics?.projects.active || 0}
              </span>
              <span className="text-xs font-semibold text-[#856E64]">
                de {metrics?.projects.total || 0} totais
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[rgba(45,25,15,0.08)]">
            <p className="text-[11px] text-[#856E64] font-medium">Em todos os escritórios ativos</p>
          </div>
        </div>

        {/* Card 3: Clientes */}
        <div className="card-surface interactive-card flex flex-col justify-between rounded-3xl p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C85A17]">
                Clientes Finais
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#EDE4D8] text-[#C85A17]">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-serif-editorial font-bold text-[#1F140E] leading-none tabular-nums">
                {metrics?.clients.totalInvites || 0}
              </span>
              <span className="text-xs font-semibold text-[#856E64]">links gerados</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[rgba(45,25,15,0.08)]">
            <p className="text-[11px] text-[#856E64] font-medium">Acompanham obras via WhatsApp</p>
          </div>
        </div>

        {/* Card 4: Tráfego */}
        <div className="card-surface interactive-card flex flex-col justify-between rounded-3xl p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C85A17]">
                Visualizações (30 Dias)
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#EBF7EE] text-[#15803D]">
                <Activity className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-serif-editorial font-bold text-[#15803D] leading-none tabular-nums">
                {metrics?.totalAccessLast30Days || 0}
              </span>
              <span className="text-xs font-semibold text-[#856E64]">acessos reais</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[rgba(45,25,15,0.08)]">
            <p className="text-[11px] text-[#856E64] font-medium">Com janela anti-spam de 10 min</p>
          </div>
        </div>
      </div>
    </section>
  );
}

