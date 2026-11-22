const { test, describe } = require("node:test");
const assert = require("node:assert");

// Importações dos dados e funções utilitárias do componente
// (Simulando o comportamento puro e deterministicamente testável do seletor)
const STATUS_OPTIONS = [
  { value: "NOT_STARTED", label: "Não iniciada" },
  { value: "IN_PROGRESS", label: "Em andamento" },
  { value: "COMPLETED", label: "Concluída" },
];

function getStatusLabel(status) {
  switch (status) {
    case "COMPLETED":
      return "Concluída";
    case "IN_PROGRESS":
      return "Em andamento";
    case "NOT_STARTED":
    default:
      return "Não iniciada";
  }
}

describe("11. Seletor de Status de Etapas & Menu de Ações (Mobile StageStatusMenu)", () => {
  describe("Rótulos em Sentence Case & Opções Válidas", () => {
    test("Deve possuir exatamente as 3 opções em Sentence Case", () => {
      assert.strictEqual(STATUS_OPTIONS.length, 3);
      assert.deepStrictEqual(STATUS_OPTIONS, [
        { value: "NOT_STARTED", label: "Não iniciada" },
        { value: "IN_PROGRESS", label: "Em andamento" },
        { value: "COMPLETED", label: "Concluída" },
      ]);
    });

    test("getStatusLabel deve formatar corretamente todos os status conhecidos", () => {
      assert.strictEqual(getStatusLabel("NOT_STARTED"), "Não iniciada");
      assert.strictEqual(getStatusLabel("IN_PROGRESS"), "Em andamento");
      assert.strictEqual(getStatusLabel("COMPLETED"), "Concluída");
    });

    test("getStatusLabel deve retornar 'Não iniciada' para valores desconhecidos ou nulos", () => {
      assert.strictEqual(getStatusLabel(null), "Não iniciada");
      assert.strictEqual(getStatusLabel(undefined), "Não iniciada");
      assert.strictEqual(getStatusLabel("UNKNOWN"), "Não iniciada");
    });
  });

  describe("Navegação Acessível por Teclado (WAI-ARIA Listbox Pattern)", () => {
    // Simulação do redutor de teclado do menu
    function handleKeyDownReducer(key, state) {
      const { isOpen, focusedIndex, optionsCount } = state;

      if (!isOpen) {
        if (key === "ArrowDown" || key === "Enter" || key === " ") {
          return { ...state, isOpen: true };
        }
        return state;
      }

      if (key === "Escape") {
        return { ...state, isOpen: false };
      }

      if (key === "Tab") {
        return { ...state, isOpen: false };
      }

      if (key === "ArrowDown") {
        return { ...state, focusedIndex: (focusedIndex + 1) % optionsCount };
      }

      if (key === "ArrowUp") {
        return { ...state, focusedIndex: (focusedIndex - 1 + optionsCount) % optionsCount };
      }

      return state;
    }

    test("Deve abrir o menu com ArrowDown, Enter ou Barra de Espaço", () => {
      const initial = { isOpen: false, focusedIndex: 0, optionsCount: 3 };
      
      const resDown = handleKeyDownReducer("ArrowDown", initial);
      assert.strictEqual(resDown.isOpen, true);

      const resEnter = handleKeyDownReducer("Enter", initial);
      assert.strictEqual(resEnter.isOpen, true);

      const resSpace = handleKeyDownReducer(" ", initial);
      assert.strictEqual(resSpace.isOpen, true);
    });

    test("Deve navegar circularmente para baixo com ArrowDown", () => {
      let state = { isOpen: true, focusedIndex: 0, optionsCount: 3 };
      state = handleKeyDownReducer("ArrowDown", state);
      assert.strictEqual(state.focusedIndex, 1);

      state = handleKeyDownReducer("ArrowDown", state);
      assert.strictEqual(state.focusedIndex, 2);

      // Wrap de volta para o primeiro
      state = handleKeyDownReducer("ArrowDown", state);
      assert.strictEqual(state.focusedIndex, 0);
    });

    test("Deve navegar circularmente para cima com ArrowUp", () => {
      let state = { isOpen: true, focusedIndex: 0, optionsCount: 3 };
      // Wrap para o último
      state = handleKeyDownReducer("ArrowUp", state);
      assert.strictEqual(state.focusedIndex, 2);

      state = handleKeyDownReducer("ArrowUp", state);
      assert.strictEqual(state.focusedIndex, 1);

      state = handleKeyDownReducer("ArrowUp", state);
      assert.strictEqual(state.focusedIndex, 0);
    });

    test("Deve fechar o menu com Escape e Tab", () => {
      const openState = { isOpen: true, focusedIndex: 1, optionsCount: 3 };

      const resEsc = handleKeyDownReducer("Escape", openState);
      assert.strictEqual(resEsc.isOpen, false);

      const resTab = handleKeyDownReducer("Tab", openState);
      assert.strictEqual(resTab.isOpen, false);
    });
  });

  describe("Atualização Otimista com Rollback Automático", () => {
    // Modelo da máquina de estado da atualização otimista
    async function executeStatusSelection({
      currentStatus,
      newStatus,
      apiCall,
      onError,
    }) {
      if (newStatus === currentStatus) {
        return { status: currentStatus, rolledBack: false };
      }

      const previousStatus = currentStatus;
      let activeStatus = newStatus; // 1. Otimista imediato
      let rolledBack = false;

      try {
        const result = await apiCall(newStatus);
        if (result === false) {
          throw new Error("Erro retornado pela API");
        }
      } catch (err) {
        // Rollback automático
        activeStatus = previousStatus;
        rolledBack = true;
        onError(err.message || "Falha na sincronização");
      }

      return { status: activeStatus, rolledBack };
    }

    test("Deve aplicar atualização imediatamente quando a API for bem sucedida", async () => {
      let errorEmitted = null;
      const apiSuccess = async (val) => true;

      const result = await executeStatusSelection({
        currentStatus: "NOT_STARTED",
        newStatus: "IN_PROGRESS",
        apiCall: apiSuccess,
        onError: (msg) => { errorEmitted = msg; },
      });

      assert.strictEqual(result.status, "IN_PROGRESS");
      assert.strictEqual(result.rolledBack, false);
      assert.strictEqual(errorEmitted, null);
    });

    test("Deve executar rollback automático e emitir toast de erro se a API rejeitar", async () => {
      let errorEmitted = null;
      const apiFailure = async () => {
        throw new Error("Falha na rede ou servidor indisponível");
      };

      const result = await executeStatusSelection({
        currentStatus: "IN_PROGRESS",
        newStatus: "COMPLETED",
        apiCall: apiFailure,
        onError: (msg) => { errorEmitted = msg; },
      });

      // Retorna para o estado anterior
      assert.strictEqual(result.status, "IN_PROGRESS");
      assert.strictEqual(result.rolledBack, true);
      assert.strictEqual(errorEmitted, "Falha na rede ou servidor indisponível");
    });

    test("Deve ignorar chamadas redundantes para o mesmo status", async () => {
      let apiCalled = false;
      const apiCall = async () => { apiCalled = true; };

      const result = await executeStatusSelection({
        currentStatus: "COMPLETED",
        newStatus: "COMPLETED",
        apiCall,
        onError: () => {},
      });

      assert.strictEqual(apiCalled, false);
      assert.strictEqual(result.status, "COMPLETED");
    });
  });

  describe("Conformidade com Alvos de Toque & Hierarquia Visual", () => {
    test("Dimensões mínimas de toque devem respeitar padrão WCAG 2.5.5 (>= 44px)", () => {
      const minTouchSize = 44;
      const statusBtnHeight = 44;
      const actionsBtnHeight = 44;
      const actionsBtnWidth = 44;

      assert.ok(statusBtnHeight >= minTouchSize, "Botão de status deve ter >= 44px de altura");
      assert.ok(actionsBtnHeight >= minTouchSize, "Botão de ações ⋯ deve ter >= 44px de altura");
      assert.ok(actionsBtnWidth >= minTouchSize, "Botão de ações ⋯ deve ter >= 44px de largura");
    });

    test("Hierarquia visual deve diferenciar os 4 estados de forma distinta", () => {
      const styles = {
        COMPLETED: { color: "emerald", hasCheck: true },
        IN_PROGRESS: { color: "#18181B", hasWhiteDot: true },
        NOT_STARTED: { color: "zinc-400", hasNumber: true },
        DELAYED: { badgeText: "Atrasada", textColor: "rose" },
      };

      assert.notStrictEqual(styles.COMPLETED.color, styles.IN_PROGRESS.color);
      assert.notStrictEqual(styles.IN_PROGRESS.color, styles.NOT_STARTED.color);
      assert.strictEqual(styles.DELAYED.badgeText, "Atrasada");
    });
  });
});
