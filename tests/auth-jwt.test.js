const { test, describe } = require("node:test");
const assert = require("node:assert");
const jwt = require("jsonwebtoken");

describe("1. Segurança de Autenticação & JWT", () => {
  test("Deve rejeitar JWT_SECRET ausente ou vazio", () => {
    function getJwtSecret(secret) {
      if (!secret || secret.trim().length < 32) {
        throw new Error("[FATAL AUTH ERROR] JWT_SECRET não configurado ou possui menos de 32 caracteres.");
      }
      return secret;
    }

    assert.throws(
      () => getJwtSecret(undefined),
      /\[FATAL AUTH ERROR\] JWT_SECRET não configurado/
    );

    assert.throws(
      () => getJwtSecret(""),
      /\[FATAL AUTH ERROR\] JWT_SECRET não configurado/
    );
  });

  test("Deve rejeitar JWT_SECRET com menos de 32 caracteres", () => {
    function getJwtSecret(secret) {
      if (!secret || secret.trim().length < 32) {
        throw new Error("[FATAL AUTH ERROR] JWT_SECRET não configurado ou possui menos de 32 caracteres.");
      }
      return secret;
    }

    const shortSecret = "curto-123456789"; // 15 caracteres
    assert.throws(
      () => getJwtSecret(shortSecret),
      /\[FATAL AUTH ERROR\] JWT_SECRET não configurado ou possui menos de 32 caracteres/
    );
  });

  test("Deve assinar e verificar token com secret válido (>= 32 caracteres)", () => {
    const validSecret = "este-e-um-secret-super-seguro-com-mais-de-32-caracteres!";
    const payload = {
      userId: "usr_123",
      tenantId: "tnt_456",
      role: "OWNER",
    };

    const token = jwt.sign(payload, validSecret, { expiresIn: "1h" });
    assert.ok(token);
    assert.strictEqual(typeof token, "string");

    const decoded = jwt.verify(token, validSecret);
    assert.strictEqual(decoded.userId, "usr_123");
    assert.strictEqual(decoded.tenantId, "tnt_456");
    assert.strictEqual(decoded.role, "OWNER");
  });
});

