"use client";

import { CheckCircle2 } from "lucide-react";

export interface PortalStage {
  id: string;
  name: string;
  description?: string | null;
  weight: number;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | string;
  dateExpectedStart?: string | Date | null;
  dateExpectedEnd?: string | Date | null;
}

interface PortalStagesTabProps {
  stages: PortalStage[];
}

export function PortalStagesTab({ stages }: PortalStagesTabProps) {
  return (
    <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm tab-content-fade pb-10">
      <h3 className="font-heading text-base font-bold text-stone-900 mb-6">Etapas da Reforma</h3>

      <div className="relative border-l-2 border-amber-200 ml-4 sm:ml-6 space-y-6 sm:space-y-8 pl-6 sm:pl-8">
        {stages.map((stage, idx) => {
          const isCompleted = stage.status === "COMPLETED";
          const isInProgress = stage.status === "IN_PROGRESS";

          return (
            <div key={stage.id} className="relative">
              {/* Marcador do Ponto com respiro lateral generoso (nunca corta na borda do card) */}
              <div
                className={`absolute -left-[37px] sm:-left-[45px] flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full border-2 ${
                  isCompleted
                    ? "border-emerald-600 bg-emerald-500 text-white"
                    : isInProgress
                    ? "border-amber-700 bg-amber-800 text-white animate-pulse"
                    : "border-stone-300 bg-white text-stone-400"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                ) : (
                  <span className="text-[10px] font-bold">{idx + 1}</span>
                )}
              </div>

              <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h4 className="font-heading text-sm font-bold text-stone-900 leading-snug">{stage.name}</h4>
                  <span
                    className={`self-start sm:self-auto shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                      isCompleted
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : isInProgress
                        ? "bg-amber-50 text-amber-900 border-amber-300"
                        : "bg-stone-100 text-stone-600 border-stone-300"
                    }`}
                  >
                    {isCompleted
                      ? "✓ Concluída"
                      : isInProgress
                      ? "Em Execução"
                      : "Aguardando Início"}
                  </span>
                </div>

                {stage.description && (
                  <p className="mt-1.5 text-xs text-stone-600">{stage.description}</p>
                )}

                <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-stone-500 border-t border-stone-200/60 pt-2">
                  <span>Peso de Impacto: {stage.weight}</span>
                  <span>
                    {stage.dateExpectedStart
                      ? `${new Date(stage.dateExpectedStart).toLocaleDateString("pt-BR")} até ${
                          stage.dateExpectedEnd
                            ? new Date(stage.dateExpectedEnd).toLocaleDateString("pt-BR")
                            : "—"
                        }`
                      : "Cronograma flexível"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
