"use client";

import { Trash2 } from "lucide-react";

interface ObraDeleteUpdateModalProps {
  updateToDelete: { id: string; title: string } | null;
  onClose: () => void;
  deleting: boolean;
  onConfirm: () => void;
}

export function ObraDeleteUpdateModal({
  updateToDelete,
  onClose,
  deleting,
  onConfirm,
}: ObraDeleteUpdateModalProps) {
  if (!updateToDelete) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm modal-overlay-fade">
      <div className="bg-white modal-card-slide w-full max-w-md rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 border border-zinc-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
            <Trash2 className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
              Confirmar Ação
            </span>
            <h3 className="font-serif-editorial text-lg font-bold text-zinc-900 mt-0.5">
              Excluir Relato do Diário?
            </h3>
            <p className="mt-2 text-xs text-zinc-600 leading-relaxed">
              Tem certeza que deseja apagar o relato <strong className="text-zinc-900 font-bold">"{updateToDelete.title}"</strong>? Ele será removido permanentemente do histórico e do portal do cliente.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-zinc-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl text-rose-600 hover:bg-rose-50 border-rose-200"
          >
            {deleting ? "Excluindo..." : "Sim, Excluir Relato"}
          </button>
        </div>
      </div>
    </div>
  );
}
