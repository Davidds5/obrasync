"use client";

import { X, AlertTriangle, CheckCircle2 } from "lucide-react";

export interface AdminConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmButtonText: string;
  confirmButtonColor: "amber" | "emerald" | "rose";
  onClose: () => void;
  onConfirm: () => void;
}

export function AdminConfirmModal({
  isOpen,
  title,
  description,
  confirmButtonText,
  confirmButtonColor,
  onClose,
  onConfirm,
}: AdminConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm modal-overlay-fade">
      <div className="bg-white modal-card-slide relative w-full max-w-md rounded-2xl p-6 space-y-4 border border-zinc-200 shadow-2xl">
        {/* Botão Fechar */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-900"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Ícone e Título */}
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
              confirmButtonColor === "rose"
                ? "bg-rose-50 text-rose-600 border-rose-200"
                : confirmButtonColor === "emerald"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-zinc-100 text-zinc-800 border-zinc-200"
            }`}
          >
            {confirmButtonColor === "rose" ? (
              <AlertTriangle className="h-6 w-6" />
            ) : (
              <CheckCircle2 className="h-6 w-6" />
            )}
          </div>
          <div>
            <h3 className="font-serif-editorial text-lg font-bold text-zinc-900 leading-tight">
              {title}
            </h3>
          </div>
        </div>

        {/* Descrição com Informações Claras */}
        <p className="text-xs text-zinc-600 leading-relaxed">
          {description}
        </p>

        {/* Botões de Ação */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-100">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-xs font-bold rounded-xl shadow-md transition text-white ${
              confirmButtonColor === "rose"
                ? "bg-rose-600 hover:bg-rose-700"
                : confirmButtonColor === "emerald"
                ? "bg-emerald-700 hover:bg-emerald-800"
                : "btn-tactile"
            }`}
          >
            {confirmButtonText}
          </button>
        </div>
      </div>
    </div>
  );
}

