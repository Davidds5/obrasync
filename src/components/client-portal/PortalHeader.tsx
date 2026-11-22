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
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 sm:px-6 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#18181B] text-white shadow-xs">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif-editorial text-sm sm:text-base font-bold tracking-tight text-[#141416]">
                {tenantName}
              </span>
              {isDemo && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-900 border border-amber-300">
                  Demonstração
                </span>
              )}
            </div>
            <span className="block text-[10px] text-stone-500">Portal do Cliente</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleFullscreen}
            title={isFullscreen ? "Sair da Apresentação" : "Modo Apresentação (Tela Cheia)"}
            className="btn-secondary-tactile flex h-8 w-8 items-center justify-center rounded-xl text-stone-600"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-800 border border-stone-200">
            {progressPercentage}% Concluído
          </span>
        </div>
      </div>
    </header>
  );
}
