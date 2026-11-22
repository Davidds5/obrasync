"use client";

import { Send, Eye, Lock, Edit, Trash2, Image as ImageIcon } from "lucide-react";
import { StageItem } from "./ObraStagesTab";

export interface UpdateItem {
  id: string;
  title: string;
  description?: string | null;
  visibleToClient: boolean;
  createdAt: string | Date;
  author?: { name?: string | null };
  stage?: { id: string; name: string } | null;
  stageId?: string | null;
  photos?: (string | { id?: string; photoUrl?: string; url?: string })[];
  images?: string[];
}

interface ObraUpdatesTabProps {
  stages: StageItem[];
  updates: UpdateItem[];
  updateTitle: string;
  setUpdateTitle: (title: string) => void;
  updateDescription: string;
  setUpdateDescription: (description: string) => void;
  updateStageId: string;
  setUpdateStageId: (stageId: string) => void;
  visibleToClient: boolean;
  setVisibleToClient: (visible: boolean) => void;
  selectedPhotos: string[];
  submittingUpdate: boolean;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (index: number) => void;
  onCreateUpdate: (e: React.FormEvent) => void;
  onStartEditUpdate: (up: UpdateItem) => void;
  onSelectUpdateToDelete: (up: { id: string; title: string }) => void;
}

export function ObraUpdatesTab({
  stages,
  updates,
  updateTitle,
  setUpdateTitle,
  updateDescription,
  setUpdateDescription,
  updateStageId,
  setUpdateStageId,
  visibleToClient,
  setVisibleToClient,
  selectedPhotos,
  submittingUpdate,
  onFileUpload,
  onRemoveImage,
  onCreateUpdate,
  onStartEditUpdate,
  onSelectUpdateToDelete,
}: ObraUpdatesTabProps) {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 tab-content-fade">
      {/* Formulário Novo Relato */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200/90">
        <h3 className="font-serif-editorial text-base font-bold text-zinc-900 mb-4">Novo Relato no Diário</h3>
        <form onSubmit={onCreateUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Título do Relato *</label>
            <input
              type="text"
              required
              placeholder="Ex: Concretagem da laje e alvenaria iniciada"
              value={updateTitle}
              onChange={(e) => setUpdateTitle(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Descrição Detalhada</label>
            <textarea
              rows={3}
              placeholder="Conte o que foi realizado na obra hoje..."
              value={updateDescription}
              onChange={(e) => setUpdateDescription(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Vincular a uma Etapa</label>
            <select
              value={updateStageId}
              onChange={(e) => setUpdateStageId(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-bold text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none"
            >
              <option value="">Geral / Sem etapa específica</option>
              {stages.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.name}
                </option>
              ))}
            </select>
          </div>

          {/* Upload de Fotos */}
          <div>
            <label className="block text-xs font-bold text-zinc-900 mb-1">Fotos da Obra</label>
            <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-4 py-3 text-xs font-bold text-zinc-700 transition hover:bg-zinc-100">
              <ImageIcon className="h-4 w-4 text-zinc-600" />
              <span>Escolher fotos do computador / celular</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={onFileUpload}
                className="hidden"
              />
            </label>

            {/* Previews de Fotos */}
            {selectedPhotos.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {selectedPhotos.map((photoUrl, idx) => (
                  <div key={idx} className="group relative h-16 w-full rounded-xl overflow-hidden border border-zinc-200 shadow-xs">
                    <img src={photoUrl} alt="Preview" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => onRemoveImage(idx)}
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
              id="clientVisible"
              checked={visibleToClient}
              onChange={(e) => setVisibleToClient(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
            />
            <label htmlFor="clientVisible" className="text-xs font-bold text-zinc-900 cursor-pointer">
              Visível no portal do cliente
            </label>
          </div>

          <button
            type="submit"
            disabled={submittingUpdate}
            className="btn-tactile flex w-full items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{submittingUpdate ? "Publicando..." : "Publicar Relato"}</span>
          </button>
        </form>
      </div>

      {/* Timeline do Diário */}
      <div className="lg:col-span-2 space-y-4">
        <h3 className="font-serif-editorial text-base font-bold text-zinc-900">Histórico de Publicações</h3>

        {updates.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-zinc-200 p-8 text-center text-xs text-zinc-500">
            Nenhum relato publicado no diário ainda. Adicione o primeiro no formulário ao lado!
          </div>
        ) : (
          <div className="space-y-4">
            {updates.map((up) => (
              <div key={up.id} className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-zinc-200/90 hover:border-zinc-300 transition">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-serif-editorial text-sm sm:text-base font-bold text-zinc-900 leading-snug">{up.title}</h4>
                      {up.visibleToClient ? (
                        <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200 shrink-0">
                          <Eye className="h-3 w-3" /> Visível pro cliente
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold text-zinc-600 border border-zinc-200 shrink-0">
                          <Lock className="h-3 w-3" /> Privado do escritório
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">
                      {new Date(up.createdAt).toLocaleDateString("pt-BR")} às{" "}
                      {new Date(up.createdAt).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      • Publicado por {up.author?.name || "Arquiteta"}
                      {up.stage?.name && (
                        <span className="ml-2 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold text-zinc-700 border border-zinc-200">
                          Etapa: {up.stage.name}
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Ações Rápidas: Editar e Excluir */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onStartEditUpdate(up)}
                      className="btn-secondary-tactile p-1.5 rounded-xl text-zinc-600 hover:text-zinc-900"
                      title="Editar Relato"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onSelectUpdateToDelete({ id: up.id, title: up.title })}
                      className="btn-secondary-tactile p-1.5 rounded-xl text-zinc-600 hover:text-rose-600"
                      title="Excluir Relato"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {up.description && (
                  <p className="mt-3 text-xs sm:text-sm text-zinc-700 leading-relaxed">{up.description}</p>
                )}

                {/* Fotos do Relato */}
                {((up.photos && up.photos.length > 0) || (up.images && up.images.length > 0)) && (
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(up.photos || up.images || []).map((photo, pIdx) => {
                      const url = typeof photo === "string" ? photo : photo.photoUrl || photo.url;
                      if (!url) return null;
                      return (
                        <div key={typeof photo !== "string" && photo.id ? photo.id : pIdx} className="h-28 w-full rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100 shadow-xs relative flex items-center justify-center">
                          <img
                            src={url}
                            alt="Foto da obra"
                            className="h-full w-full object-cover hover:scale-105 transition duration-300"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400 p-2 -z-0">
                            <ImageIcon className="h-6 w-6 mb-1 text-zinc-300" />
                            <span className="text-[10px] text-zinc-400 font-medium text-center">Registro Fotográfico</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
