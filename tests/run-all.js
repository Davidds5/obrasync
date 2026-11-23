const { spawn } = require("child_process");

console.log("=================================================================");
console.log("🚀 OBRASYNC — EXECUÇÃO DA SUÍTE DE TESTES AUTOMATIZADOS (FASE 6)");
console.log("=================================================================\n");

const testFiles = [
  "tests/auth-jwt.test.js",
  "tests/cron-security.test.js",
  "tests/pin-hash.test.js",
  "tests/past-due-grace.test.js",
  "tests/tenant-isolation.test.js",
  "tests/weighted-progress.test.js",
  "tests/anonymize-ip.test.js",
  "tests/zod-schemas.test.js",
  "tests/stripe-webhook.test.js",
  "tests/nav-padrao.test.js",
  "tests/date-union-regression.test.js",
  "tests/route-handlers.test.js",
  "tests/tenant-idor-isolation.test.js",
  "tests/stage-status-selector.test.js",
  "tests/security-fixes-audit.test.js",
  "tests/mitigation-empty-response.test.js",
];

const proc = spawn(process.execPath, ["--test", ...testFiles], {
  stdio: "inherit",
});

proc.on("close", (code) => {
  if (code === 0) {
    console.log("\n=================================================================");
    console.log("✅ TODOS OS TESTES PASSARAM COM SUCESSO (0 FALHAS)!");
    console.log("=================================================================");
  } else {
    console.error(`\n❌ Falha na execução dos testes (Código de saída: ${code})`);
    process.exit(code);
  }
});
