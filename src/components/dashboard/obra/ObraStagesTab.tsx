"use client";

import { useState } from "react";
import { CheckCircle2, Plus, AlertTriangle } from "lucide-react";
import { StageStatusMenu, StageStatusValue } from "./StageStatusMenu";
import { StageActionsMenu } from "./StageActionsMenu";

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
  onUpdateStatus: (stageId: string, newStatus: string) => void | Promise<any>;
  onOpenAddStageModal: () => void;
  onSelectStageToDelete: (stage: { id: string; name: string }) => void;
  onOpenEditStage?: (stage: StageItem) => void;
}

export function ObraStagesTab({
  stages,
  onUpdateStatus,
  onOpenAddStageModal,
  onSelectStageToDelete,
  onOpenEditStage,
}: ObraStagesTabProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleStatusChange = async (stageId: string, newStatus: StageStatusValue) => {
    try {
      setErrorMessage(null);
      await onUpdateStatus(stageId, newStatus);
    } catch {
      setErrorMessage("Erro ao atualizar status da etapa. Revertendo...");
      throw new Error("Erro de comunicação com a API");
    }
  };

  return (
    <div className="space-y-3.5 tab-content-fade">
      {/* Toast de Erro com Rollback */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-700 flex items-center justify-between animate-in fade-in duration-150"
        >
          <span>{errorMessage}</span>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-rose-500 hover:text-rose-700 text-xs px-2 py-1"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Cabeçalho da Aba */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-zinc-500 font-medium">
          Altere o status das etapas para atualizar automaticamente o progresso do cliente.
        </p>
        <button
          onClick={onOpenAddStageModal}
          className="btn-tactile w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl shrink-0 min-h-[44px]"
        >
          <Plus size={15} strokeWidth={2.5} />
          <span>Adicionar Etapa</span>
        </button>
      </div>

      {/* Lista Compacta de Etapas */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-xs border border-zinc-200/90 divide-y divide-zinc-100">
        {stages.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500 font-medium">
            Nenhuma etapa cadastrada ainda. Clique em "Adicionar Etapa" para iniciar o cronograma!
          </div>
        ) : (
          stages.map((stage, index) => {
            const isCompleted = stage.status === "COMPLETED";
            const isInProgress = stage.status === "IN_PROGRESS";
            const isNotStarted = stage.status === "NOT_STARTED" || !stage.status;
            const isDelayed =
              !isCompleted &&
              stage.dateExpectedEnd &&
              new Date(stage.dateExpectedEnd) < new Date();

            return (
              <div
                key={stage.id}
                data-stage-id={stage.id}
                className="py-2.5 px-3.5 sm:py-3.5 sm:px-5 flex items-center gap-3 transition-colors duration-150 stage-row"
              >
                {/* 1. Indicador Circular de Estado à Esquerda (Sem Repetição de Verde) */}
                <div
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors select-none ${
                    isCompleted
                      ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                      : isInProgress
                      ? "bg-[#18181B] text-white border-[#18181B]"
                      : "bg-zinc-100 text-zinc-400 border-zinc-300"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 size={16} strokeWidth={2.4} />
                  ) : isInProgress ? (
                    <span className="h-2.5 w-2.5 rounded-full bg-white shadow-xs" />
                  ) : (
                    <span className="text-[11px] font-bold text-zinc-400">{index + 1}</span>
                  )}
                </div>

                {/* 2. Conteúdo Central: Título na mesma linha do Status */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    {/* Título com até 2 linhas que NUNCA empurra o status */}
                    <h4
                      className="font-bold text-zinc-900 text-xs sm:text-sm leading-snug line-clamp-2 min-w-0 flex-1"
                      title={stage.name}
                    >
                      {stage.name}
                    </h4>

                    {/* Controles à Direita na MESMA LINHA */}
                    <div className="shrink-0 flex items-center gap-1 ml-1.5">
                      {/* Seletor Customizado de Status (Sentence Case, Acessível) */}
                      <StageStatusMenu
                        currentStatus={stage.status}
                        onSelect={(newStatus) => handleStatusChange(stage.id, newStatus)}
                        onError={(msg) => setErrorMessage(msg)}
                      />

                      {/* Menu de Ações "⋯" (44x44px, Exclusão Segura) */}
                      <StageActionsMenu
                        stageName={stage.name}
                        onEdit={onOpenEditStage ? () => onOpenEditStage(stage) : undefined}
                        onDelete={() => onSelectStageToDelete({ id: stage.id, name: stage.name })}
                      />
                    </div>
                  </div>

                  {/* Subtítulo com contraste AA legível: Peso • Datas • Atrasada */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-zinc-600 mt-1">
                    <span className="font-semibold text-zinc-700">Peso {stage.weight}</span>
                    <span className="text-zinc-300" aria-hidden="true">•</span>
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
                        <span className="text-zinc-300" aria-hidden="true">•</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
                          <AlertTriangle size={11} strokeWidth={2.4} />
                          <span>Atrasada</span>
                        </span>
                      </>
                    )}
                  </div>

                  {stage.description && (
                    <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-1">{stage.description}</p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
