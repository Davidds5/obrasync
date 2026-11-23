const { test, describe } = require("node:test");
const assert = require("node:assert");
const { validateEnv } = require("../src/lib/env.ts");
const { safeReadApiResponse } = require("../src/lib/safe-fetch.ts");

describe("Mitigação de Erro Vazio e Robustez de Tratamento de Erros de API", () => {
  test("1. validateEnv() continua exigindo Upstash Redis em produção (Regra 3)", () => {
    const origEnv = process.env.NODE_ENV;
    const origPhase = process.env.NEXT_PHASE;
    const origLifecycle = process.env.npm_lifecycle_event;
    const origUrl = process.env.UPSTASH_REDIS_REST_URL;
    const origToken = process.env.UPSTASH_REDIS_REST_TOKEN;

    process.env.NODE_ENV = "production";
    delete process.env.NEXT_PHASE;
    delete process.env.npm_lifecycle_event;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;

    try {
      assert.throws(
        () => validateEnv(),
        /UPSTASH_REDIS_REST_URL/,
        "Deve lançar erro fatal mencionando UPSTASH_REDIS_REST_URL em produção"
      );
    } finally {
      process.env.NODE_ENV = origEnv;
      if (origPhase) process.env.NEXT_PHASE = origPhase;
      if (origLifecycle) process.env.npm_lifecycle_event = origLifecycle;
      if (origUrl) process.env.UPSTASH_REDIS_REST_URL = origUrl;
      if (origToken) process.env.UPSTASH_REDIS_REST_TOKEN = origToken;
    }
  });

  test("2. safeReadApiResponse() trata resposta vazia com status 500 sem lançar SyntaxError", async () => {
    // Simula resposta vazia da Vercel (0 bytes) em HTTP 500
    const emptyResponse = new Response("", {
      status: 500,
      headers: { "Content-Type": "text/plain" },
    });

    const result = await safeReadApiResponse(emptyResponse);
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.data, null);
    assert.strictEqual(typeof result.error, "string");
    assert.ok(
      result.error.includes("Erro interno no servidor"),
      `Mensagem esperada amigável, recebido: ${result.error}`
    );
    assert.ok(!result.error.includes("JSON"), "Não deve vazar 'Unexpected end of JSON input'");
  });

  test("3. safeReadApiResponse() trata resposta HTML (ex: 502/504 Bad Gateway) com mensagem amigável", async () => {
    const htmlResponse = new Response("<html><body>502 Bad Gateway</body></html>", {
      status: 502,
      headers: { "Content-Type": "text/html" },
    });

    const result = await safeReadApiResponse(htmlResponse);
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.data, null);
    assert.ok(!result.error.includes("SyntaxError"));
    assert.ok(result.error.includes("Erro interno no servidor"));
  });

  test("4. safeReadApiResponse() lê JSON válido de erro retornado pela API", async () => {
    const jsonErrorResponse = new Response(
      JSON.stringify({ error: "Credenciais inválidas." }),
      {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }
    );

    const result = await safeReadApiResponse(jsonErrorResponse);
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.error, "Credenciais inválidas.");
    assert.strictEqual(result.data.error, "Credenciais inválidas.");
  });

  test("5. safeReadApiResponse() lê JSON válido de sucesso (200 OK)", async () => {
    const successResponse = new Response(
      JSON.stringify({ success: true, message: "Sucesso!" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );

    const result = await safeReadApiResponse(successResponse);
    assert.strictEqual(result.ok, true);
    assert.strictEqual(result.error, null);
    assert.strictEqual(result.data.success, true);
    assert.strictEqual(result.data.message, "Sucesso!");
  });
});
