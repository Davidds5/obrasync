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
      <div className="card-surface modal-card-slide relative w-full max-w-md rounded-3xl p-6 space-y-4">
        {/* Botão Fechar */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#856E64] hover:text-[#1F140E]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Ícone e Título */}
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
              confirmButtonColor === "rose"
                ? "bg-[#FDECEC] text-[#DC2626]"
                : confirmButtonColor === "emerald"
                ? "bg-[#EBF7EE] text-[#15803D]"
                : "bg-[#EDE4D8] text-[#C85A17]"
            }`}
          >
            {confirmButtonColor === "rose" ? (
              <AlertTriangle className="h-6 w-6" />
            ) : (
              <CheckCircle2 className="h-6 w-6" />
            )}
          </div>
          <div>
            <h3 className="font-serif-editorial text-lg font-bold text-[#1F140E] leading-tight">
              {title}
            </h3>
          </div>
        </div>

        {/* Descrição com Informações Claras */}
        <p className="text-xs text-[#5C453B] leading-relaxed">
          {description}
        </p>

        {/* Botões de Ação */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[rgba(45,25,15,0.08)]">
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
                ? "bg-[#DC2626] hover:bg-[#B91C1C]"
                : confirmButtonColor === "emerald"
                ? "bg-[#15803D] hover:bg-[#166534]"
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

