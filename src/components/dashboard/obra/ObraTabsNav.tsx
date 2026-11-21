"use client";

import { Clock, Send, Paperclip } from "lucide-react";

export type ObraTabType = "stages" | "updates" | "documents";

interface ObraTabsNavProps {
  activeTab: ObraTabType;
  onTabChange: (tab: ObraTabType) => void;
  stagesCount: number;
  updatesCount: number;
  documentsCount: number;
}

export function ObraTabsNav({
  activeTab,
  onTabChange,
  stagesCount,
  updatesCount,
  documentsCount,
}: ObraTabsNavProps) {
  return (
    <div className="mb-6 grid grid-cols-3 gap-1.5 rounded-2xl bg-zinc-100 p-1.5 border border-zinc-200">
      <button
        onClick={() => onTabChange("stages")}
        className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
          activeTab === "stages"
            ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
            : "text-zinc-600 hover:text-zinc-900"
        }`}
      >
        <Clock className="h-3.5 w-3.5 shrink-0 text-zinc-700" />
        <span className="truncate">Etapas ({stagesCount})</span>
      </button>

      <button
        onClick={() => onTabChange("updates")}
        className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
          activeTab === "updates"
            ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
            : "text-zinc-600 hover:text-zinc-900"
        }`}
      >
        <Send className="h-3.5 w-3.5 shrink-0 text-zinc-700" />
        <span className="truncate">Diário ({updatesCount})</span>
      </button>

      <button
        onClick={() => onTabChange("documents")}
        className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
          activeTab === "documents"
            ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
            : "text-zinc-600 hover:text-zinc-900"
        }`}
      >
        <Paperclip className="h-3.5 w-3.5 shrink-0 text-zinc-700" />
        <span className="truncate">Plantas ({documentsCount})</span>
      </button>
    </div>
  );
}
