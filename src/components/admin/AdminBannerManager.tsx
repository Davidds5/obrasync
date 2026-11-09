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
    <section className="card-surface rounded-3xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#1F140E] flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-[#C85A17]" />
            <span>Banner Global de Avisos</span>
          </h2>
          <p className="text-xs text-[#856E64]">
            Publique alertas ou notificações que aparecem no topo para todas as arquitetas e clientes
          </p>
        </div>

        {activeBanner && (
          <button
            onClick={onDeleteBanner}
            disabled={actionLoading === "delete-banner"}
            className="btn-secondary-tactile flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl text-[#DC2626]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Desativar Aviso Ativo</span>
          </button>
        )}
      </div>

      <form onSubmit={onSaveBanner} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-[#1F140E] mb-1">
              Mensagem do Aviso *
            </label>
            <input
              type="text"
              value={bannerMessage}
              onChange={(e) => setBannerMessage(e.target.value)}
              placeholder="Ex: Manutenção programada para hoje às 23:00 (duração estimada: 15 min)."
              required
              className="w-full rounded-xl border border-[rgba(45,25,15,0.15)] bg-[#F7F3EE] px-4 py-2.5 text-xs text-[#1F140E] placeholder-[#856E64] focus:border-[#C85A17] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F140E] mb-1">
              Tipo do Alerta
            </label>
            <select
              value={bannerType}
              onChange={(e) => setBannerType(e.target.value)}
              className="w-full rounded-xl border border-[rgba(45,25,15,0.15)] bg-[#F7F3EE] px-3 py-2.5 text-xs font-bold text-[#1F140E] focus:border-[#C85A17] focus:outline-none"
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
          className="btn-tactile flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl"
        >
          <Megaphone className="h-3.5 w-3.5" />
          <span>Publicar Aviso Global</span>
        </button>
      </form>
    </section>
  );
}

