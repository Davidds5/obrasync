const { test, describe } = require("node:test");
const assert = require("node:assert");
const crypto = require("crypto");

describe("2. Segurança do Cron & Proteção Timing-Safe", () => {
  const SERVER_CRON_SECRET = "super-secret-cron-token-32-chars-long!";

  function verifyCronAuthorization(authHeader, configuredSecret) {
    if (!configuredSecret) {
      return { status: 500, error: "Serviço de cron não configurado." };
    }
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { status: 401, error: "Não autorizado." };
    }

    const token = authHeader.replace("Bearer ", "").trim();
    const tokenBuf = Buffer.from(token);
    const secretBuf = Buffer.from(configuredSecret);

    if (tokenBuf.length !== secretBuf.length || !crypto.timingSafeEqual(tokenBuf, secretBuf)) {
      return { status: 401, error: "Token de cron inválido." };
    }

    return { status: 200, success: true };
  }

  test("Deve retornar 401 quando o header Authorization estiver ausente", () => {
    const res = verifyCronAuthorization(null, SERVER_CRON_SECRET);
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.error, "Não autorizado.");
  });

  test("Deve retornar 401 quando o header Authorization não for Bearer", () => {
    const res = verifyCronAuthorization("Basic user:pass", SERVER_CRON_SECRET);
    assert.strictEqual(res.status, 401);
  });

  test("Deve retornar 401 quando o token tiver tamanho diferente do secret", () => {
    const res = verifyCronAuthorization("Bearer token-errado", SERVER_CRON_SECRET);
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.error, "Token de cron inválido.");
  });

  test("Deve retornar 401 quando o token tiver o mesmo tamanho mas conteúdo incorreto", () => {
    const wrongTokenSameLength = "x".repeat(SERVER_CRON_SECRET.length);
    const res = verifyCronAuthorization(`Bearer ${wrongTokenSameLength}`, SERVER_CRON_SECRET);
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.error, "Token de cron inválido.");
  });

  test("Deve retornar 200 com autorização timing-safe quando o token estiver correto", () => {
    const res = verifyCronAuthorization(`Bearer ${SERVER_CRON_SECRET}`, SERVER_CRON_SECRET);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.success, true);
  });
});

