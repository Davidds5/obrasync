"use client";

import { useEffect, useState } from "react";
import { Wifi, WifiOff, RefreshCw, CheckCircle2 } from "lucide-react";
import {
  getPendingOfflineUpdates,
  syncAllPendingUpdates,
} from "@/lib/offline-sync";

export default function OfflineSyncBadge() {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState(false);

  const updateCounts = async () => {
    const list = await getPendingOfflineUpdates();
    setPendingCount(list.length);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    setIsOnline(navigator.onLine);
    updateCounts();

    // Registra Service Worker para suporte PWA se suportado
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.warn("[PWA] Falha ao registrar Service Worker:", err);
      });
    }

    const handleOnline = async () => {
      setIsOnline(true);
      // Auto-sync ao reconectar
      setIsSyncing(true);
      const result = await syncAllPendingUpdates();
      setIsSyncing(false);
      await updateCounts();
      if (result.synced > 0) {
        setSyncSuccessMsg(true);
        setTimeout(() => setSyncSuccessMsg(false), 4000);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    const handleOfflineCount = (e: Event) => {
      const customEvent = e as CustomEvent<{ count?: number }>;
      setPendingCount(customEvent.detail?.count || 0);
    };

    const handleSynced = () => {
      setSyncSuccessMsg(true);
      setTimeout(() => setSyncSuccessMsg(false), 4000);
      updateCounts();
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("obrasync:offline-count", handleOfflineCount);
    window.addEventListener("obrasync:synced", handleSynced);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("obrasync:offline-count", handleOfflineCount);
      window.removeEventListener("obrasync:synced", handleSynced);
    };
  }, []);

  const handleManualSync = async () => {
    if (!isOnline || isSyncing) return;
    setIsSyncing(true);
    const result = await syncAllPendingUpdates();
    setIsSyncing(false);
    await updateCounts();
    if (result.synced > 0) {
      setSyncSuccessMsg(true);
      setTimeout(() => setSyncSuccessMsg(false), 4000);
    }
  };

  if (isOnline && pendingCount === 0 && !syncSuccessMsg) {
    return null;
  }

  return (
    <div className="sticky top-0 z-50 w-full bg-stone-900 text-white px-4 py-2 text-xs transition-all shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <div className="flex items-center gap-2">
          {!isOnline ? (
            <>
              <WifiOff className="h-4 w-4 text-amber-400 shrink-0 animate-pulse" />
              <span className="font-medium text-amber-200">
                Modo Canteiro Offline: Sem conexão de rede. Novos relatos estão sendo salvos localmente.
              </span>
            </>
          ) : syncSuccessMsg ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span className="font-medium text-emerald-200">
                Sincronização concluída! Todos os relatos offline foram publicados na obra.
              </span>
            </>
          ) : (
            <>
              <Wifi className="h-4 w-4 text-emerald-400 shrink-0" />
              <span className="font-medium text-stone-300">
                Conexão restabelecida. {pendingCount} relato(s) pendente(s) na fila.
              </span>
            </>
          )}
        </div>

        {isOnline && pendingCount > 0 && (
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex items-center gap-1.5 rounded-lg bg-amber-800 hover:bg-amber-700 px-2.5 py-1 font-bold text-white transition disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`h-3 w-3 ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? "Sincronizando..." : `Sincronizar (${pendingCount})`}</span>
          </button>
        )}
      </div>
    </div>
  );
}
