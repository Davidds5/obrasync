"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, Plus, AlertTriangle, WifiOff, Info } from "lucide-react";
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
  const [statusMessage, setStatusMessage] = useState<{
    type: "error" | "info";
    text: string;
  } | null>(null);

  // Sincronização automática quando a conexão online retornar
  useEffect(() => {
    const handleOnline = async () => {
      try {
        const queueStr = localStorage.getItem("obrasync_pending_stage_status_queue");
        if (!queueStr) return;
        const queue = JSON.parse(queueStr);
        if (!Array.isArray(queue) || queue.length === 0) return;

        setStatusMessage({
          type: "info",
          text: "Conexão restabelecida! Sincronizando etapas pendentes...",
        });

        for (const item of queue) {
          await onUpdateStatus(item.stageId, item.newStatus);
        }

        localStorage.removeItem("obrasync_pending_stage_status_queue");
        setStatusMessage({
          type: "info",
          text: "Etapas sincronizadas com o servidor com sucesso!",
        });
        setTimeout(() => setStatusMessage(null), 4000);
      } catch (err) {
        console.warn("Falha ao sincronizar fila offline de etapas:", err);
      }
    };

    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [onUpdateStatus]);

  const handleStatusChange = async (stageId: string, newStatus: StageStatusValue) => {
    const isOffline = typeof navigator !== "undefined" && !navigator.onLine;

    // Se estiver sem conexão direta, guarda na fila e NÃO faz rollback
    if (isOffline) {
      try {
        const existingQueue = JSON.parse(
          localStorage.getItem("obrasync_pending_stage_status_queue") || "[]"
        );
        existingQueue.push({ stageId, newStatus, timestamp: Date.now() });
        localStorage.setItem(
          "obrasync_pending_stage_status_queue",
          JSON.stringify(existingQueue)
        );
      } catch {}

      setStatusMessage({
        type: "info",
        text: "Modo offline: alteração salva no dispositivo. Será sincronizada assim que a internet voltar.",
      });
      return;
    }

    try {
      setStatusMessage(null);
      const res = await onUpdateStatus(stageId, newStatus);
      if (res === false) {
        throw new Error("Erro retornado pelo servidor ao atualizar status");
      }
    } catch (err: unknown) {
      // Se falhou por queda de sinal/rede, salva na fila offline e mantém a alteração otimista
      const isNetworkError =
        typeof navigator !== "undefined" &&
        (!navigator.onLine ||
          (err instanceof Error &&
            (err.message.includes("fetch") ||
              err.message.includes("network") ||
              err.message.includes("Failed to fetch"))));

      if (isNetworkError) {
        try {
          const existingQueue = JSON.parse(
            localStorage.getItem("obrasync_pending_stage_status_queue") || "[]"
          );
          existingQueue.push({ stageId, newStatus, timestamp: Date.now() });
          localStorage.setItem(
            "obrasync_pending_stage_status_queue",
            JSON.stringify(existingQueue)
          );
        } catch {}

        setStatusMessage({
          type: "info",
          text: "Sem sinal: alteração guardada no dispositivo e pronta para sincronização.",
        });
        return; // Não lança erro, evitando rollback desnecessário por falta de rede
      }

      // Erro real de regra de negócio do servidor (401, 404, etc.)
      setStatusMessage({
        type: "error",
        text: "Erro ao atualizar status da etapa. Revertendo...",
      });
      throw new Error("Erro de comunicação com a API");
    }
  };

  return (
    <div className="space-y-3.5 tab-content-fade">
      {/* Toast de Alerta (Erro ou Notificação Offline) */}
      {statusMessage && (
        <div
          role="alert"
          className={`rounded-xl p-3 text-xs font-bold flex items-center justify-between animate-in fade-in duration-150 border ${
            statusMessage.type === "error"
              ? "bg-rose-50 border-rose-200 text-rose-700"
              : "bg-amber-50 border-amber-200 text-amber-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === "error" ? (
              <AlertTriangle size={15} className="shrink-0 text-rose-600" />
            ) : (
              <WifiOff size={15} className="shrink-0 text-amber-600" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-xs px-2 py-1 font-semibold hover:opacity-75 cursor-pointer ml-2 shrink-0"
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
                className="py-3 px-3.5 sm:py-3.5 sm:px-5 flex items-start gap-3 transition-colors duration-150 stage-row"
              >
                {/* 1. Indicador Circular de Estado à Esquerda (Alinhado à 1ª linha do título) */}
                <div
                  aria-hidden="true"
                  className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors select-none mt-0.5 ${
                    isCompleted
                      ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                      : isInProgress
                      ? "bg-[#18181B] text-white border-[#18181B]"
                      : "bg-zinc-100 text-zinc-400 border-zinc-300"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 size={15} strokeWidth={2.4} />
                  ) : isInProgress ? (
                    <span className="h-2 w-2 rounded-full bg-white shadow-xs" />
                  ) : (
                    <span className="text-[10px] sm:text-[11px] font-bold text-zinc-400">{index + 1}</span>
                  )}
                </div>

                {/* 2. Conteúdo Central: Título Completo sem Reticências + Controles na 1ª linha */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                    {/* Título completo (nunca corta o nome da etapa com reticências) */}
                    <h4
                      className="font-bold text-zinc-900 text-xs sm:text-sm leading-snug break-words min-w-0 flex-1"
                      title={stage.name}
                    >
                      {stage.name}
                    </h4>

                    {/* Controles à Direita alinhados no topo */}
                    <div className="shrink-0 flex items-center gap-1 sm:gap-1.5 ml-1.5 sm:ml-2 self-start mt-0.5">
                      {/* Seletor Customizado de Status (Sentence Case, Acessível, via Portal) */}
                      <StageStatusMenu
                        currentStatus={stage.status}
                        onSelect={(newStatus) => handleStatusChange(stage.id, newStatus)}
                        onError={(msg) =>
                          setStatusMessage({ type: "error", text: msg })
                        }
                      />

                      {/* Menu de Ações "⋯" (44x44px, Exclusão Segura via Portal) */}
                      <StageActionsMenu
                        stageName={stage.name}
                        onEdit={() => {
                          if (onOpenEditStage) {
                            onOpenEditStage(stage);
                          } else {
                            setStatusMessage({
                              type: "info",
                              text: `Para alterar o status de "${stage.name}", use o seletor rápido. Edição avançada em breve.`,
                            });
                          }
                        }}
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
                    <p className="text-[11px] text-zinc-500 mt-1 line-clamp-2">{stage.description}</p>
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
