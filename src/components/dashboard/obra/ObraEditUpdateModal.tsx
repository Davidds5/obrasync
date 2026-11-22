"use client";

import { X, Edit, Image as ImageIcon } from "lucide-react";
import { StageItem } from "./ObraStagesTab";

interface ObraEditUpdateModalProps {
  editingUpdate: any;
  onClose: () => void;
  title: string;
  setTitle: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  stageId: string;
  setStageId: (v: string) => void;
  visibleToClient: boolean;
  setVisibleToClient: (v: boolean) => void;
  photos: string[];
  saving: boolean;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: (idx: number) => void;
  onSubmit: (e: React.FormEvent) => void;
  stages: StageItem[];
}

export function ObraEditUpdateModal({
  editingUpdate,
  onClose,
  title,
  setTitle,
  description,
  setDescription,
  stageId,
  setStageId,
  visibleToClient,
  setVisibleToClient,
  photos,
  saving,
  onFileUpload,
  onRemovePhoto,
  onSubmit,
  stages,
}: ObraEditUpdateModalProps) {
  if (!editingUpdate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm modal-overlay-fade">
      <div className="bg-white modal-card-slide w-full max-w-lg rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 border border-zinc-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800 border border-zinc-200">
              <Edit className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-serif-editorial text-base font-bold text-zinc-900">
                Editar Relato do Diário
              </h3>
              <p className="text-[11px] text-zinc-500">Atualize título, fotos ou visibilidade para o cliente</p>
            </div>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-900 p-1">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Título do Relato *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Descrição Detalhada</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Vincular a uma Etapa</label>
            <select
              value={stageId}
              onChange={(e) => setStageId(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
            >
              <option value="">Geral / Sem etapa específica</option>
              {stages.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.name}
                </option>
              ))}
            </select>
          </div>

          {/* Upload / Gerenciamento de Fotos no Modo Edição */}
          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Fotos do Relato</label>
            <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-4 py-2.5 text-xs font-bold text-zinc-700 transition hover:bg-zinc-100">
              <ImageIcon className="h-4 w-4 text-zinc-600" />
              <span>Adicionar mais fotos</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={onFileUpload}
                className="hidden"
              />
            </label>

            {photos.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {photos.map((photoUrl, idx) => (
                  <div key={idx} className="group relative h-16 w-full rounded-xl overflow-hidden border border-zinc-200 shadow-xs">
                    <img src={photoUrl} alt="Preview" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => onRemovePhoto(idx)}
                      className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/80 text-white text-[10px] transition hover:bg-rose-600"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="editClientVisible"
              checked={visibleToClient}
              onChange={(e) => setVisibleToClient(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
            />
            <label htmlFor="editClientVisible" className="text-xs font-bold text-zinc-900 cursor-pointer">
              Visível no portal do cliente
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary-tactile px-4 py-2 text-xs font-bold rounded-xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-tactile px-5 py-2 text-xs font-bold rounded-xl disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar Alterações"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
