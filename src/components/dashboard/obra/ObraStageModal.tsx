"use client";

import { X } from "lucide-react";

interface ObraStageModalProps {
  isOpen: boolean;
  onClose: () => void;
  name: string;
  setName: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  weight: number;
  setWeight: (v: number) => void;
  startDate: string;
  setStartDate: (v: string) => void;
  endDate: string;
  setEndDate: (v: string) => void;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function ObraStageModal({
  isOpen,
  onClose,
  name,
  setName,
  description,
  setDescription,
  weight,
  setWeight,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  submitting,
  onSubmit,
}: ObraStageModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm modal-overlay-fade">
      <div className="bg-white modal-card-slide w-full max-w-md rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 border border-zinc-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <h3 className="font-serif-editorial text-base font-bold text-zinc-900">Nova Etapa na Obra</h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-900 p-1">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Nome da Etapa *</label>
            <input
              type="text"
              required
              placeholder="Ex: Piscina & Área Gourmet"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Descrição (Opcional)</label>
            <input
              type="text"
              placeholder="Ex: Escavação, impermeabilização e instalação de pastilhas"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">
              Peso no Cálculo Ponderado (1 a 10) *
            </label>
            <input
              type="number"
              min="1"
              max="10"
              required
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-900 mb-1">Início Previsto</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-900 mb-1">Término Previsto</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-tactile px-5 py-2 text-xs font-bold rounded-xl disabled:opacity-50"
            >
              {submitting ? "Adicionando..." : "Salvar Etapa"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
