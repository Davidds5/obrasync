"use client";

import { Compass, Maximize2, Minimize2 } from "lucide-react";

interface PortalHeaderProps {
  tenantName: string;
  progressPercentage: number;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  isDemo?: boolean;
}

export function PortalHeader({
  tenantName,
  progressPercentage,
  isFullscreen,
  onToggleFullscreen,
  isDemo = false,
}: PortalHeaderProps) {
  return (
    <header
      data-navbar-top="true"
      className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FBFBFA]/95 backdrop-blur-md shadow-xs"
    >
      <div className="mx-auto flex max-w-4xl items-center justify-between px-3.5 sm:px-6 py-2.5 sm:py-3.5 gap-3">
        {/* Lado Esquerdo: Marca do Escritório */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#18181B] text-white shadow-xs">
            <Compass className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-serif-editorial text-xs sm:text-base font-bold tracking-tight text-[#141416] truncate">
                {tenantName}
              </span>
              {isDemo && (
                <span className="hidden sm:inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-900 border border-amber-300 shrink-0">
                  Demonstração
                </span>
              )}
            </div>
            <span className="block text-[10px] text-stone-500 truncate">Portal do Cliente</span>
          </div>
        </div>

        {/* Lado Direito: Ações & Progresso Ponderado */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onToggleFullscreen}
            title={isFullscreen ? "Sair da Apresentação" : "Modo Apresentação (Tela Cheia)"}
            className="btn-secondary-tactile flex h-8 w-8 items-center justify-center rounded-xl text-stone-600 shrink-0"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <span className="inline-flex items-center justify-center h-8 rounded-full bg-stone-100 px-2.5 sm:px-3 text-xs font-bold text-stone-800 border border-stone-200 shrink-0 whitespace-nowrap">
            <span className="sm:hidden font-mono">{progressPercentage}%</span>
            <span className="hidden sm:inline">{progressPercentage}% Concluído</span>
          </span>
        </div>
      </div>
    </header>
  );
}
