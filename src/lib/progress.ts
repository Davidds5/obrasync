import { Stage } from "@prisma/client";
import { ProgressCalculationResult, STAGE_STATUS } from "@/types";

/**
 * Calcula o progresso ponderado de uma obra baseado no peso e percentual de cada etapa.
 * Regra:
 * - Se a etapa está COMPLETED -> 100%
 * - Se a etapa tem completionPercent explícito (0 a 100), usa ele.
 * - Se completionPercent não foi informado e status é IN_PROGRESS -> considera 50% por padrão.
 * - Se NOT_STARTED -> 0%
 * - Etapas atrasadas calculam com base no progresso atual mas com flag de atraso.
 */
export function calculateWeightedProgress(
  stages: Array<Pick<Stage, "weight" | "status" | "completionPercent" | "dateExpectedEnd">>
): ProgressCalculationResult {
  if (!stages || stages.length === 0) {
    return {
      totalWeight: 0,
      completedWeight: 0,
      percentage: 0,
      totalStages: 0,
      completedStages: 0,
      inProgressStages: 0,
      delayedStages: 0,
    };
  }

  const now = new Date();
  let totalWeight = 0;
  let weightedProgressSum = 0;
  let completedStages = 0;
  let inProgressStages = 0;
  let delayedStages = 0;

  for (const stage of stages) {
    const weight = Math.max(1, stage.weight || 1);
    totalWeight += weight;

    // Verificar atraso: se a data prevista passou e o status não é COMPLETED
    const isDelayed =
      stage.dateExpectedEnd &&
      new Date(stage.dateExpectedEnd) < now &&
      stage.status !== STAGE_STATUS.COMPLETED;

    if (isDelayed || stage.status === STAGE_STATUS.DELAYED) {
      delayedStages++;
    }

    let stageProgress = 0;
    if (stage.status === STAGE_STATUS.COMPLETED) {
      stageProgress = 100;
      completedStages++;
    } else if (stage.status === STAGE_STATUS.IN_PROGRESS || stage.status === STAGE_STATUS.DELAYED) {
      stageProgress = stage.completionPercent > 0 ? stage.completionPercent : 50;
      inProgressStages++;
    } else {
      stageProgress = stage.completionPercent || 0;
    }

    weightedProgressSum += (stageProgress / 100) * weight;
  }

  const percentage = totalWeight > 0 ? Math.round((weightedProgressSum / totalWeight) * 100) : 0;

  return {
    totalWeight,
    completedWeight: Math.round(weightedProgressSum),
    percentage: Math.min(100, Math.max(0, percentage)),
    totalStages: stages.length,
    completedStages,
    inProgressStages,
    delayedStages,
  };
}

/**
 * Retorna as etapas padrão para criação de uma nova obra de arquitetura.
 */
export function getDefaultStages() {
  return [
    { name: "Estudo Preliminar & Projeto", order: 1, weight: 1 },
    { name: "Demolição & Preparação", order: 2, weight: 2 },
    { name: "Alvenaria & Estrutura", order: 3, weight: 3 },
    { name: "Instalações Hidráulicas & Elétricas", order: 4, weight: 3 },
    { name: "Revestimentos, Pisos & Pintura", order: 5, weight: 4 },
    { name: "Marcenaria, Iluminação & Louças", order: 6, weight: 3 },
    { name: "Limpeza Pós-Obra & Entrega", order: 7, weight: 1 },
  ];
}
