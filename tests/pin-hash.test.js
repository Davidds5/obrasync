const { test, describe } = require("node:test");
const assert = require("node:assert");
const bcrypt = require("bcryptjs");

describe("3. Criptografia de PIN (bcrypt) & Prevenção de Força Bruta", () => {
  const plainPin = "1234";

  test("Deve gerar hash bcrypt válido com salt 10", async () => {
    const hash = await bcrypt.hash(plainPin, 10);
    assert.ok(hash);
    assert.strictEqual(typeof hash, "string");
    assert.ok(hash.startsWith("$2a$") || hash.startsWith("$2b$") || hash.startsWith("$2y$"));
    assert.notStrictEqual(hash, plainPin);
  });

  test("Deve validar com sucesso quando o PIN informado for correto", async () => {
    const hash = await bcrypt.hash(plainPin, 10);
    const isValid = await bcrypt.compare(plainPin, hash);
    assert.strictEqual(isValid, true);
  });

  test("Deve rejeitar quando o PIN informado for incorreto", async () => {
    const hash = await bcrypt.hash(plainPin, 10);
    const isInvalid = await bcrypt.compare("9999", hash);
    assert.strictEqual(isInvalid, false);
  });

  test("Deve suportar fallback seguro para PINs legados em texto plano durante migração", async () => {
    async function verifyPinWithLegacySupport(inputPin, storedPin) {
      if (!storedPin) return false;
      const isBcrypt = storedPin.startsWith("$2a$") || storedPin.startsWith("$2b$");
      if (isBcrypt) {
        return bcrypt.compare(inputPin, storedPin);
      }
      return inputPin === storedPin;
    }

    const legacyPin = "4321";
    assert.strictEqual(await verifyPinWithLegacySupport("4321", legacyPin), true);
    assert.strictEqual(await verifyPinWithLegacySupport("0000", legacyPin), false);

    const hashedPin = await bcrypt.hash("5678", 10);
    assert.strictEqual(await verifyPinWithLegacySupport("5678", hashedPin), true);
    assert.strictEqual(await verifyPinWithLegacySupport("0000", hashedPin), false);
  });

  test("Simulação de Rate Limit: bloqueia após 5 tentativas de PIN no mesmo token + IP", () => {
    const attempts = new Map();
    const MAX_ATTEMPTS = 5;

    function recordPinAttempt(key) {
      const current = attempts.get(key) || 0;
      if (current >= MAX_ATTEMPTS) {
        return { allowed: false, remaining: 0 };
      }
      attempts.set(key, current + 1);
      return { allowed: true, remaining: MAX_ATTEMPTS - (current + 1) };
    }

    const key = "pin_attempt:token-abc:189.40.12.0";

    // 5 tentativas permitidas
    for (let i = 1; i <= 5; i++) {
      const check = recordPinAttempt(key);
      assert.strictEqual(check.allowed, true);
    }

    // 6ª tentativa bloqueada com 429
    const blockedCheck = recordPinAttempt(key);
    assert.strictEqual(blockedCheck.allowed, false);
    assert.strictEqual(blockedCheck.remaining, 0);
  });
});

