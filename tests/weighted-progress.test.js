const { test, describe } = require("node:test");
const assert = require("node:assert");

// Importa ou simula o cálculo exato de calculateWeightedProgress de src/lib/progress.ts
function calculateWeightedProgress(stages) {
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

    const isDelayed =
      stage.dateExpectedEnd &&
      new Date(stage.dateExpectedEnd) < now &&
      stage.status !== "COMPLETED";

    if (isDelayed || stage.status === "DELAYED") {
      delayedStages++;
    }

    let stageProgress = 0;
    if (stage.status === "COMPLETED") {
      stageProgress = 100;
      completedStages++;
    } else if (stage.status === "IN_PROGRESS" || stage.status === "DELAYED") {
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

describe("6. Cálculo de Progresso Ponderado Físico", () => {
  test("Deve retornar 0% para obra sem etapas cadastradas", () => {
    const res = calculateWeightedProgress([]);
    assert.strictEqual(res.percentage, 0);
    assert.strictEqual(res.totalStages, 0);
    assert.strictEqual(res.totalWeight, 0);
  });

  test("Deve retornar 0% quando stages for nulo ou indefinido", () => {
    const res = calculateWeightedProgress(null);
    assert.strictEqual(res.percentage, 0);
    assert.strictEqual(res.totalStages, 0);
  });

  test("Deve calcular 100% quando todas as etapas estiverem COMPLETED", () => {
    const stages = [
      { weight: 2, status: "COMPLETED", completionPercent: 100 },
      { weight: 3, status: "COMPLETED", completionPercent: 100 },
      { weight: 5, status: "COMPLETED", completionPercent: 100 },
    ];
    const res = calculateWeightedProgress(stages);
    assert.strictEqual(res.percentage, 100);
    assert.strictEqual(res.completedStages, 3);
    assert.strictEqual(res.totalWeight, 10);
  });

  test("Deve respeitar pesos reais no cálculo ponderado", () => {
    // Etapa 1 (peso 1) concluída (100%) -> soma 1
    // Etapa 2 (peso 3) não iniciada (0%) -> soma 0
    // Total peso = 4 -> 1/4 = 25%
    const stages = [
      { weight: 1, status: "COMPLETED", completionPercent: 100 },
      { weight: 3, status: "NOT_STARTED", completionPercent: 0 },
    ];
    const res = calculateWeightedProgress(stages);
    assert.strictEqual(res.percentage, 25);
    assert.strictEqual(res.totalWeight, 4);
  });

  test("Deve assumir 50% por padrão para etapa IN_PROGRESS sem completionPercent explícito", () => {
    // Etapa peso 2 a 50% -> soma 1
    // Total peso = 2 -> 1/2 = 50%
    const stages = [
      { weight: 2, status: "IN_PROGRESS", completionPercent: 0 },
    ];
    const res = calculateWeightedProgress(stages);
    assert.strictEqual(res.percentage, 50);
    assert.strictEqual(res.inProgressStages, 1);
  });

  test("Deve utilizar completionPercent explícito quando fornecido para IN_PROGRESS", () => {
    // Etapa peso 4 a 75% -> soma 3
    // Total peso = 4 -> 3/4 = 75%
    const stages = [
      { weight: 4, status: "IN_PROGRESS", completionPercent: 75 },
    ];
    const res = calculateWeightedProgress(stages);
    assert.strictEqual(res.percentage, 75);
  });

  test("Deve forçar peso mínimo 1 se peso for 0 ou negativo", () => {
    const stages = [
      { weight: 0, status: "COMPLETED", completionPercent: 100 },
      { weight: -2, status: "NOT_STARTED", completionPercent: 0 },
    ];
    const res = calculateWeightedProgress(stages);
    // Peso de cada uma virou 1 -> total 2, soma 1 -> 50%
    assert.strictEqual(res.totalWeight, 2);
    assert.strictEqual(res.percentage, 50);
  });

  test("Deve contabilizar etapas atrasadas corretamente", () => {
    const pastDate = new Date(Date.now() - 1000 * 60 * 60 * 24 * 5); // 5 dias atrás
    const futureDate = new Date(Date.now() + 1000 * 60 * 60 * 24 * 5); // 5 dias à frente
    const stages = [
      { weight: 2, status: "IN_PROGRESS", dateExpectedEnd: pastDate },
      { weight: 3, status: "IN_PROGRESS", dateExpectedEnd: futureDate },
      { weight: 1, status: "COMPLETED", dateExpectedEnd: pastDate }, // concluída não conta como atrasada
    ];
    const res = calculateWeightedProgress(stages);
    assert.strictEqual(res.delayedStages, 1);
    assert.strictEqual(res.completedStages, 1);
  });
});
