"use client";

import { Activity, Building2, HardHat, Users, RefreshCw } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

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
          <h2 className="text-base sm:text-lg font-bold text-zinc-900 flex items-center gap-2">
            <Activity className="h-5 w-5 text-zinc-800" />
            <span>Visão Geral da Plataforma</span>
          </h2>
          <p className="text-xs text-zinc-500">Métricas consolidadas em tempo real de todos os escritórios</p>
        </div>
        <button
          onClick={onRefresh}
          className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-zinc-900" : "text-zinc-600"}`} />
          <span>Atualizar</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Escritórios */}
        <ScrollReveal delay={0}>
          <div className="bg-white flex flex-col justify-between rounded-2xl p-6 border border-zinc-200/90 shadow-sm interactive-card">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  Escritórios
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800 border border-zinc-200">
                  <Building2 className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-zinc-900 leading-none tabular-nums">
                  <AnimatedNumber value={metrics?.tenants.total || 0} duration={400} />
                </span>
                <span className="text-xs font-semibold text-zinc-500">cadastrado(s)</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-zinc-100">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                <AnimatedNumber value={metrics?.tenants.active || 0} duration={300} /> PRO
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold text-zinc-700 border border-zinc-200">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                <AnimatedNumber value={metrics?.tenants.trial || 0} duration={300} /> Teste
              </span>
              {(metrics?.tenants.blocked || 0) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
                  <AnimatedNumber value={metrics?.tenants.blocked || 0} duration={300} /> Bloq.
                </span>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Card 2: Obras */}
        <ScrollReveal delay={60}>
          <div className="bg-white flex flex-col justify-between rounded-2xl p-6 border border-zinc-200/90 shadow-sm interactive-card">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  Obras em Andamento
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800 border border-zinc-200">
                  <HardHat className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-zinc-900 leading-none tabular-nums">
                  <AnimatedNumber value={metrics?.projects.active || 0} duration={400} />
                </span>
                <span className="text-xs font-semibold text-zinc-500">
                  de <AnimatedNumber value={metrics?.projects.total || 0} duration={400} /> totais
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100">
              <p className="text-[11px] text-zinc-500 font-medium">Em todos os escritórios ativos</p>
            </div>
          </div>
        </ScrollReveal>

        {/* Card 3: Clientes */}
        <ScrollReveal delay={120}>
          <div className="bg-white flex flex-col justify-between rounded-2xl p-6 border border-zinc-200/90 shadow-sm interactive-card">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  Clientes Finais
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800 border border-zinc-200">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-zinc-900 leading-none tabular-nums">
                  <AnimatedNumber value={metrics?.clients.totalInvites || 0} duration={400} />
                </span>
                <span className="text-xs font-semibold text-zinc-500">links gerados</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100">
              <p className="text-[11px] text-zinc-500 font-medium">Acompanham obras via WhatsApp</p>
            </div>
          </div>
        </ScrollReveal>

        {/* Card 4: Tráfego */}
        <ScrollReveal delay={180}>
          <div className="bg-white flex flex-col justify-between rounded-2xl p-6 border border-zinc-200/90 shadow-sm interactive-card">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  Visualizações (30 Dias)
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Activity className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-serif-editorial font-bold text-emerald-700 leading-none tabular-nums">
                  <AnimatedNumber value={metrics?.totalAccessLast30Days || 0} duration={450} />
                </span>
                <span className="text-xs font-semibold text-zinc-500">acessos reais</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100">
              <p className="text-[11px] text-zinc-500 font-medium">Com janela anti-spam de 10 min</p>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

