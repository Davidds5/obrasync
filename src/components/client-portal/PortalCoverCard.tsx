"use client";

import { useState } from "react";
import { Sparkles, Building2 } from "lucide-react";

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
  const [hasImgError, setHasImgError] = useState(false);
  const [imgSrc, setImgSrc] = useState(
    project.coverImageUrl || "/demo/bancada.jpg"
  );

  const handleImageError = () => {
    if (imgSrc !== "/demo/bancada.jpg") {
      setImgSrc("/demo/bancada.jpg");
    } else {
      setHasImgError(true);
    }
  };

  return (
    <div className="card-surface relative overflow-hidden rounded-3xl shadow-sm border border-stone-200/80">
      {/* Imagem de Capa com Altura Confortável e Proporcional */}
      <div className="relative min-h-[220px] sm:min-h-[260px] h-60 sm:h-72 w-full bg-stone-900 overflow-hidden select-none">
        {!hasImgError ? (
          <img
            src={imgSrc}
            alt={project.name}
            onError={handleImageError}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-stone-900 to-stone-950 text-stone-500">
            <Building2 className="h-12 w-12 opacity-30 text-stone-300" />
          </div>
        )}
        {/* Gradiente Escuro Suave para Contraste Impecável */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25 pointer-events-none" />

        {/* Topo do Card: Identificação do Escritório & Selo de Demonstração */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-white border border-white/20 shadow-xs">
            <Sparkles className="h-3 w-3 text-stone-300" />
            <span className="truncate max-w-[180px] sm:max-w-none">{tenantName}</span>
          </span>
          {isDemo && (
            <span className="inline-flex items-center rounded-full bg-amber-500/90 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white border border-amber-300/40 shadow-xs shrink-0">
              Projeto de Exemplo
            </span>
          )}
        </div>

        {/* Base do Card: Título da Obra, Endereço e Cliente */}
        <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 right-4 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white z-10">
          <div className="min-w-0 flex-1">
            <h2 className="font-serif-editorial text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight drop-shadow-sm">
              {project.name}
            </h2>
            <p className="text-xs text-stone-200 mt-1 drop-shadow-xs font-medium">
              {project.address || "São Paulo, SP"}
            </p>
          </div>

          <div className="shrink-0 text-left sm:text-right bg-black/40 sm:bg-transparent backdrop-blur-xs sm:backdrop-blur-none px-3 py-1.5 sm:p-0 rounded-xl sm:rounded-none border border-white/10 sm:border-0 self-start sm:self-auto">
            <span className="text-[10px] text-stone-300 uppercase tracking-wider font-semibold block">
              Cliente
            </span>
            <p className="text-sm font-bold text-white leading-tight">
              {project.clientName || "Cliente Especial"}
            </p>
          </div>
        </div>
      </div>

      {/* Barra de Progresso Ponderado da Obra */}
      <div className="p-5 sm:p-6">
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
