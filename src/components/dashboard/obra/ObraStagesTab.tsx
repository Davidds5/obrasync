"use client";

import { CheckCircle2, Plus, AlertTriangle, Trash2 } from "lucide-react";

export interface StageItem {
  id: string;
  name: string;
  description?: string | null;
  weight: number;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | string;
  dateExpectedStart?: string | Date | null;
  dateExpectedEnd?: string | Date | null;
}

interface ObraStagesTabProps {
  stages: StageItem[];
  onUpdateStatus: (stageId: string, newStatus: string) => void;
  onOpenAddStageModal: () => void;
  onSelectStageToDelete: (stage: { id: string; name: string }) => void;
}

export function ObraStagesTab({
  stages,
  onUpdateStatus,
  onOpenAddStageModal,
  onSelectStageToDelete,
}: ObraStagesTabProps) {
  return (
    <div className="space-y-4 tab-content-fade">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-zinc-500 font-medium">
          Altere o status das etapas para atualizar automaticamente o progresso do cliente.
        </p>
        <button
          onClick={onOpenAddStageModal}
          className="btn-tactile w-full sm:w-auto flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Adicionar Etapa</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-zinc-200/90 divide-y divide-zinc-100">
        {stages.map((stage, index) => {
          const isDelayed =
            stage.status !== "COMPLETED" &&
            stage.dateExpectedEnd &&
            new Date(stage.dateExpectedEnd) < new Date();

          return (
            <div
              key={stage.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:bg-zinc-50/70 transition interactive-item"
            >
              <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                    stage.status === "COMPLETED"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                      : stage.status === "IN_PROGRESS"
                      ? "bg-zinc-900 text-white border-zinc-900"
                      : "bg-zinc-100 text-zinc-600 border-zinc-300"
                  }`}
                >
                  {stage.status === "COMPLETED" ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-zinc-900 text-sm sm:text-base leading-snug">
                    {stage.name}
                  </h4>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 mt-1">
                    <span className="font-bold text-zinc-700">Peso {stage.weight}</span>
                    <span>•</span>
                    <span>
                      {stage.dateExpectedStart
                        ? new Date(stage.dateExpectedStart).toLocaleDateString("pt-BR")
                        : "—"}{" "}
                      até{" "}
                      {stage.dateExpectedEnd
                        ? new Date(stage.dateExpectedEnd).toLocaleDateString("pt-BR")
                        : "—"}
                    </span>
                    {isDelayed && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
                          <AlertTriangle className="h-3 w-3" /> Atrasada
                        </span>
                      </>
                    )}
                  </div>
                  {stage.description && (
                    <p className="text-[11px] text-zinc-500 mt-0.5">{stage.description}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto pt-2.5 sm:pt-0 border-t sm:border-0 border-zinc-100 shrink-0">
                <select
                  value={stage.status}
                  onChange={(e) => onUpdateStatus(stage.id, e.target.value)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold border focus:outline-none transition cursor-pointer flex-1 sm:flex-none ${
                    stage.status === "COMPLETED"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : stage.status === "IN_PROGRESS"
                      ? "bg-zinc-900 text-white border-zinc-900"
                      : "bg-zinc-50 text-zinc-700 border-zinc-200"
                  }`}
                >
                  <option value="NOT_STARTED" className="bg-white text-zinc-900">Não Iniciada</option>
                  <option value="IN_PROGRESS" className="bg-white text-zinc-900">Em Andamento</option>
                  <option value="COMPLETED" className="bg-white text-zinc-900">Concluída</option>
                </select>
                <button
                  onClick={() => onSelectStageToDelete({ id: stage.id, name: stage.name })}
                  title="Excluir Etapa"
                  className="btn-secondary-tactile p-2 rounded-xl text-zinc-500 hover:text-rose-600 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
