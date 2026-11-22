const { test, describe } = require("node:test");
const assert = require("node:assert");

describe("10. Padrão Oficial de Navegação Clovin (Variação 1 - nav-padrao)", () => {
  // Simulação da lógica de rotas isentas do BottomNavBar
  function shouldRenderBottomNav(pathname, isPreview = false) {
    if (
      pathname === "/" ||
      pathname === "/login" ||
      pathname === "/termos" ||
      pathname === "/privacidade" ||
      (pathname.startsWith("/acompanhar") && !isPreview)
    ) {
      return false;
    }
    return true;
  }

  // Simulação do cálculo de índice ativo
  function getActiveIndex(pathname, statusFilter) {
    if (pathname === "/dashboard" && !statusFilter) {
      return 0; // Obras
    } else if (pathname === "/dashboard" && statusFilter === "IN_PROGRESS") {
      return 1; // Andamento
    } else if (pathname.startsWith("/acompanhar")) {
      return 3; // Demo
    }
    return -1;
  }

  // Simulação da alternância do estado colapsado com persistência
  function toggleSidebarState(currentState, mockStorage) {
    const nextState = !currentState;
    mockStorage.setItem("obrasync_sidebar_collapsed", String(nextState));
    return nextState;
  }

  test("Deve isentar rotas públicas e portal deslogado da barra inferior", () => {
    assert.strictEqual(shouldRenderBottomNav("/"), false, "Landing page deve ser isenta");
    assert.strictEqual(shouldRenderBottomNav("/login"), false, "Tela de login deve ser isenta");
    assert.strictEqual(shouldRenderBottomNav("/termos"), false, "Termos de uso deve ser isenta");
    assert.strictEqual(shouldRenderBottomNav("/privacidade"), false, "Privacidade deve ser isenta");
    assert.strictEqual(shouldRenderBottomNav("/acompanhar/token-xyz", false), false, "Portal do cliente deslogado deve ser isento");
  });

  test("Deve renderizar barra inferior no dashboard e no modo preview da arquiteta", () => {
    assert.strictEqual(shouldRenderBottomNav("/dashboard"), true, "Dashboard deve exibir");
    assert.strictEqual(shouldRenderBottomNav("/dashboard/obras/123"), true, "Detalhes da obra deve exibir");
    assert.strictEqual(shouldRenderBottomNav("/acompanhar/demo", true), true, "Preview deve exibir");
  });

  test("Deve calcular o índice ativo correto da pílula deslizante", () => {
    assert.strictEqual(getActiveIndex("/dashboard", null), 0, "Aba Obras ativa");
    assert.strictEqual(getActiveIndex("/dashboard", "IN_PROGRESS"), 1, "Aba Andamento ativa");
    assert.strictEqual(getActiveIndex("/acompanhar/demo", null), 3, "Aba Demo ativa");
  });

  test("Deve alternar e persistir o estado colapsado da barra lateral", () => {
    const storage = {};
    const mockStorage = {
      setItem: (k, v) => { storage[k] = v; },
      getItem: (k) => storage[k] || null,
    };

    let collapsed = false;
    collapsed = toggleSidebarState(collapsed, mockStorage);
    assert.strictEqual(collapsed, true);
    assert.strictEqual(mockStorage.getItem("obrasync_sidebar_collapsed"), "true");

    collapsed = toggleSidebarState(collapsed, mockStorage);
    assert.strictEqual(collapsed, false);
    assert.strictEqual(mockStorage.getItem("obrasync_sidebar_collapsed"), "false");
  });
});
