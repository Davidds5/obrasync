const { test, describe } = require("node:test");
const assert = require("node:assert");
const { z } = require("zod");

// Schemas essenciais espelhados de src/lib/validations.ts
const authRegisterSchema = z.object({
  action: z.literal("register"),
  officeName: z.string().trim().min(2).max(100),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  password: z.string().min(10).max(100),
  acceptTerms: z.literal(true, {
    message: "Você deve ler e concordar com os Termos de Uso e a Política de Privacidade para criar uma conta.",
  }),
});

const cloudinaryUrlSchema = z
  .string()
  .trim()
  .url()
  .refine(
    (url) => {
      try {
        const parsed = new URL(url);
        return (
          parsed.protocol === "https:" &&
          (parsed.hostname === "res.cloudinary.com" || parsed.hostname.endsWith(".cloudinary.com"))
        );
      } catch {
        return false;
      }
    },
    {
      message: "A URL deve ser segura (HTTPS) e hospedada no Cloudinary.",
    }
  );

const portalPinSchema = z
  .string()
  .trim()
  .min(3, "O PIN deve ter no mínimo 3 caracteres.")
  .max(20, "O PIN deve ter no máximo 20 caracteres.")
  .optional()
  .nullable()
  .or(z.literal(""));

describe("8. Validação de Schemas Zod (Segurança de Entrada)", () => {
  test("Deve rejeitar registro quando acceptTerms for false ou ausente", () => {
    const invalidData1 = {
      action: "register",
      officeName: "Studio Teste",
      name: "Arquiteta Teste",
      email: "teste@exemplo.com",
      password: "senha-segura-123",
      acceptTerms: false,
    };
    const res1 = authRegisterSchema.safeParse(invalidData1);
    assert.strictEqual(res1.success, false);

    const invalidData2 = {
      action: "register",
      officeName: "Studio Teste",
      name: "Arquiteta Teste",
      email: "teste@exemplo.com",
      password: "senha-segura-123",
    };
    const res2 = authRegisterSchema.safeParse(invalidData2);
    assert.strictEqual(res2.success, false);
  });

  test("Deve aceitar registro quando todos os campos e acceptTerms: true forem fornecidos", () => {
    const validData = {
      action: "register",
      officeName: "Studio Mariana Rios",
      name: "Mariana Rios",
      email: "mariana@studio.com",
      password: "senha-segura-123",
      acceptTerms: true,
    };
    const res = authRegisterSchema.safeParse(validData);
    assert.strictEqual(res.success, true);
  });

  test("Deve validar URLs e exigir HTTPS e domínio Cloudinary estrito", () => {
    const validUrl = "https://res.cloudinary.com/demo/image/upload/sample.jpg";
    assert.strictEqual(cloudinaryUrlSchema.safeParse(validUrl).success, true);

    // Rejeita HTTP não seguro
    const insecureUrl = "http://res.cloudinary.com/demo/image/upload/sample.jpg";
    assert.strictEqual(cloudinaryUrlSchema.safeParse(insecureUrl).success, false);

    // Rejeita domínio arbitrário malicioso
    const evilUrl = "https://attacker.com/malicious.jpg";
    assert.strictEqual(cloudinaryUrlSchema.safeParse(evilUrl).success, false);

    // Rejeita string que não é URL
    assert.strictEqual(cloudinaryUrlSchema.safeParse("not-a-url").success, false);
  });

  test("Deve validar regras de PIN do Portal", () => {
    assert.strictEqual(portalPinSchema.safeParse("1234").success, true);
    assert.strictEqual(portalPinSchema.safeParse("OBRA-2026").success, true);
    assert.strictEqual(portalPinSchema.safeParse("").success, true); // Opcional vazio
    assert.strictEqual(portalPinSchema.safeParse(null).success, true); // Opcional nulo

    // Rejeita PIN muito curto (< 3 chars)
    assert.strictEqual(portalPinSchema.safeParse("12").success, false);
    // Rejeita PIN muito longo (> 20 chars)
    assert.strictEqual(portalPinSchema.safeParse("123456789012345678901").success, false);
  });
});
