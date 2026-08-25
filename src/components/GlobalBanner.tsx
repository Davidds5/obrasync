"use client";

import { useEffect, useState } from "react";
import { Info, AlertTriangle, AlertCircle, X } from "lucide-react";

interface BannerData {
  id: string;
  message: string;
  type: "INFO" | "AVISO" | "URGENTE";
}

export function GlobalBanner() {
  const [banner, setBanner] = useState<BannerData | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    async function loadBanner() {
      try {
        const res = await fetch("/api/banner/active");
        if (res.ok) {
          const data = await res.json();
          if (data.banner) {
            setBanner(data.banner);
          }
        }
      } catch (err) {
        console.error("Erro ao carregar banner ativo:", err);
      }
    }

    loadBanner();
  }, []);

  if (!banner || dismissed) return null;

  const bgStyles = {
    INFO: "bg-blue-900/95 text-blue-100 border-blue-700",
    AVISO: "bg-amber-900/95 text-amber-100 border-amber-700",
    URGENTE: "bg-rose-900/95 text-rose-100 border-rose-700",
  }[banner.type];

  const Icon = {
    INFO: Info,
    AVISO: AlertTriangle,
    URGENTE: AlertCircle,
  }[banner.type];

  return (
    <div
      className={`sticky top-0 z-50 flex items-center justify-between border-b px-4 py-2.5 text-xs font-semibold backdrop-blur-md transition-all ${bgStyles}`}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-2 text-center">
        <Icon className="h-4 w-4 shrink-0" />
        <span>{banner.message}</span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="rounded-lg p-1 text-white/70 transition hover:bg-white/10 hover:text-white"
        title="Fechar aviso"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
