"use client";

import { X, AlertTriangle, RefreshCw } from "lucide-react";

interface ObraRegenerateTokenModalProps {
  isOpen: boolean;
  onClose: () => void;
  regenerating: boolean;
  onConfirm: () => void;
  clientName?: string | null;
}

export function ObraRegenerateTokenModal({
  isOpen,
  onClose,
  regenerating,
  onConfirm,
  clientName,
}: ObraRegenerateTokenModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm modal-overlay-fade">
      <div className="bg-white modal-card-slide w-full max-w-md rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5 border border-zinc-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-serif-editorial text-base font-bold text-zinc-900">
                Regenerar Link do Cliente?
              </h3>
              <p className="text-[11px] text-zinc-500">Revogação imediata do link anterior</p>
            </div>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-900 p-1">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 space-y-1.5 leading-relaxed">
          <p className="font-bold">⚠️ Atenção: Ação Irreversível</p>
          <p>
            Ao gerar um novo link de acesso exclusivo, o link anterior compartilhado com{" "}
            <strong>{clientName || "o cliente"}</strong> deixará de funcionar imediatamente.
          </p>
          <p className="text-[11px] text-amber-800">
            Recomendado caso o link tenha sido enviado para a pessoa errada ou vazado em grupos.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-100">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={regenerating}
            onClick={onConfirm}
            className="btn-tactile flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? "animate-spin" : ""}`} />
            <span>{regenerating ? "Regenerando..." : "Sim, Gerar Novo Link"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
