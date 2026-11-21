"use client";

import { Sparkles } from "lucide-react";

interface PortalCoverCardProps {
  project: {
    name: string;
    address?: string | null;
    clientName?: string | null;
    coverImageUrl?: string | null;
  };
  tenantName: string;
  progressPercentage: number;
  isDemo?: boolean;
}

export function PortalCoverCard({
  project,
  tenantName,
  progressPercentage,
  isDemo = false,
}: PortalCoverCardProps) {
  return (
    <div className="card-surface relative overflow-hidden rounded-3xl shadow-sm border border-stone-200/80">
      <div className="relative h-48 sm:h-64 w-full bg-stone-100">
        <img
          src={
            project.coverImageUrl ||
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
          }
          alt={project.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-md px-3 py-0.5 text-[11px] font-bold text-white border border-white/20">
                <Sparkles className="h-3 w-3 text-stone-300" />
                {tenantName}
              </span>
              {isDemo && (
                <span className="inline-flex items-center rounded-full bg-amber-500/80 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-bold text-white border border-amber-300/40">
                  Projeto de Exemplo
                </span>
              )}
            </div>
            <h2 className="font-serif-editorial text-xl sm:text-2xl font-bold tracking-tight text-white mt-1">
              {project.name}
            </h2>
            <p className="text-xs text-stone-300 mt-0.5">{project.address || "São Paulo, SP"}</p>
          </div>

          <div className="shrink-0 text-left sm:text-right">
            <span className="text-[10px] text-stone-300 uppercase tracking-wider font-semibold">
              Cliente
            </span>
            <p className="text-sm font-bold text-white">{project.clientName || "Cliente Especial"}</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="flex justify-between text-xs font-bold text-[#141416] mb-2">
          <span>Evolução Geral da Obra</span>
          <span className="text-[#141416] font-mono text-sm">{progressPercentage}%</span>
        </div>
        <div className="h-3 w-full bg-stone-100 rounded-full overflow-hidden border border-stone-200/60">
          <div
            className="h-full bg-gradient-to-r from-[#18181B] to-[#786452] rounded-full progress-animated"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}
