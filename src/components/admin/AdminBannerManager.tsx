"use client";

import { Megaphone, Trash2 } from "lucide-react";

interface AdminBannerManagerProps {
  activeBanner: {
    message: string;
    type: string;
  } | null;
  bannerMessage: string;
  setBannerMessage: (val: string) => void;
  bannerType: string;
  setBannerType: (val: string) => void;
  actionLoading: string | null;
  onSaveBanner: (e: React.FormEvent) => void;
  onDeleteBanner: () => void;
}

export function AdminBannerManager({
  activeBanner,
  bannerMessage,
  setBannerMessage,
  bannerType,
  setBannerType,
  actionLoading,
  onSaveBanner,
  onDeleteBanner,
}: AdminBannerManagerProps) {
  return (
    <section className="bg-white rounded-2xl border border-zinc-200/90 shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-zinc-900 flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-zinc-800" />
            <span>Banner Global de Avisos</span>
          </h2>
          <p className="text-xs text-zinc-500">
            Publique alertas ou notificações que aparecem no topo para todas as arquitetas e clientes
          </p>
        </div>

        {activeBanner && (
          <button
            onClick={onDeleteBanner}
            disabled={actionLoading === "delete-banner"}
            className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl text-rose-600 hover:bg-rose-50 border-rose-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Desativar Aviso Ativo</span>
          </button>
        )}
      </div>

      <form onSubmit={onSaveBanner} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-zinc-900 mb-1">
              Mensagem do Aviso *
            </label>
            <input
              type="text"
              value={bannerMessage}
              onChange={(e) => setBannerMessage(e.target.value)}
              placeholder="Ex: Manutenção programada para hoje às 23:00 (duração estimada: 15 min)."
              required
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">
              Tipo do Alerta
            </label>
            <select
              value={bannerType}
              onChange={(e) => setBannerType(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
            >
              <option value="INFO">Azul (Informativo / Novidade)</option>
              <option value="AVISO">Amarelo (Aviso de Manutenção)</option>
              <option value="URGENTE">Vermelho (Urgente / Alerta)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={actionLoading === "banner"}
          className="btn-tactile flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl shadow-md"
        >
          <Megaphone className="h-3.5 w-3.5" />
          <span>Publicar Aviso Global</span>
        </button>
      </form>
    </section>
  );
}

