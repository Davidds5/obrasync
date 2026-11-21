"use client";

export type PortalTabType = "feed" | "stages" | "documents";

interface PortalTabsNavProps {
  activeTab: PortalTabType;
  onTabChange: (tab: PortalTabType) => void;
  updatesCount: number;
  stagesCount: number;
  documentsCount: number;
}

export function PortalTabsNav({
  activeTab,
  onTabChange,
  updatesCount,
  stagesCount,
  documentsCount,
}: PortalTabsNavProps) {
  return (
    <div className="mt-6 grid grid-cols-3 gap-1.5 rounded-2xl bg-zinc-100 p-1.5 border border-zinc-200">
      <button
        onClick={() => onTabChange("feed")}
        className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
          activeTab === "feed"
            ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
            : "text-zinc-600 hover:text-zinc-900"
        }`}
      >
        <span>Diário</span>
        <span className="opacity-80 font-mono">({updatesCount})</span>
      </button>
      <button
        onClick={() => onTabChange("stages")}
        className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
          activeTab === "stages"
            ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
            : "text-zinc-600 hover:text-zinc-900"
        }`}
      >
        <span>Etapas</span>
        <span className="opacity-80 font-mono">({stagesCount})</span>
      </button>
      <button
        onClick={() => onTabChange("documents")}
        className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl py-2 px-1 text-[11px] sm:text-xs font-bold transition text-center ${
          activeTab === "documents"
            ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/60"
            : "text-zinc-600 hover:text-zinc-900"
        }`}
      >
        <span>Plantas</span>
        <span className="opacity-80 font-mono">({documentsCount})</span>
      </button>
    </div>
  );
}
