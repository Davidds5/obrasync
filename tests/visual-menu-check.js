/**
 * OBRASYNC — Teste Visual Automatizado de Navegador (Playwright)
 * Valida a imunidade do menu de status a sobreposições de Stacking Context
 * e corte por overflow, utilizando elementFromPoint.
 *
 * Como rodar:
 *   node tests/visual-menu-check.js
 */

const { chromium } = require("C:/Users/david/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright");

async function run() {
  console.log("Iniciando verificação visual do menu de status (Playwright)...");
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });

  try {
    // 1. Login
    await context.request.post("http://localhost:3000/api/auth", {
      data: { action: "login", email: "mariana@studiorios.com.br", password: "senha123" },
    });

    const page = await context.newPage();
    const projectId = "cmudgroi90006ni8mmbhjhh5s";
    await page.goto(`http://localhost:3000/dashboard/obras/${projectId}`, { waitUntil: "networkidle" });

    // Dispensar banner de cookie se houver
    const cookieBtn = page.locator('aside[aria-label="Aviso sobre cookies essenciais"] button:has-text("Entendi")');
    if (await cookieBtn.count() > 0) {
      await cookieBtn.click();
      await page.waitForTimeout(300);
    }

    // Ativar aba Etapas
    const etapasTab = page.locator('button:has-text("Etapas")');
    if (await etapasTab.count() > 0) {
      await etapasTab.first().click();
      await page.waitForTimeout(400);
    }

    const statusButtons = page.locator('button[aria-haspopup="listbox"]');
    const middleBtn = statusButtons.nth(2);
    await middleBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await middleBtn.click();
    await page.waitForTimeout(400);

    // Validação com elementFromPoint
    const check = await page.evaluate(() => {
      const menu = document.querySelector('[role="listbox"]');
      if (!menu) return { success: false, reason: "Menu não encontrado" };

      const options = Array.from(menu.querySelectorAll('[role="option"]'));
      const optionsCheck = options.map((opt) => {
        const oRect = opt.getBoundingClientRect();
        const centerX = oRect.left + oRect.width / 2;
        const centerY = oRect.top + oRect.height / 2;
        const topEl = document.elementFromPoint(centerX, centerY);
        return {
          text: opt.innerText.trim(),
          isCovered: topEl ? !opt.contains(topEl) : true,
          topElementTag: topEl ? topEl.tagName : null,
        };
      });

      return {
        success: optionsCheck.every((o) => !o.isCovered),
        optionsCheck,
      };
    });

    console.log("Resultado da Verificação:", JSON.stringify(check, null, 2));
    if (check.success) {
      console.log("\n✅ SUCESSO: Todas as opções do menu estão 100% visíveis no topo via elementFromPoint!");
    } else {
      console.error("\n❌ FALHA: Alguma opção está sobreposta por outro elemento.");
      process.exit(1);
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("Erro ao rodar teste:", err);
  process.exit(1);
});
