/**
 * Validação antecipada de variáveis de ambiente essenciais.
 * Em produção, falha imediatamente se faltar algum segredo crítico.
 */

const requiredProductionEnvVars = [
  "JWT_SECRET",
  "DATABASE_URL",
  "CRON_SECRET",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
] as const;

export function validateEnv() {
  const isProduction = process.env.NODE_ENV === "production";
  const missing: string[] = [];

  for (const key of requiredProductionEnvVars) {
    const value = process.env[key];
    if (!value || value.trim() === "") {
      missing.push(key);
    }
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (jwtSecret && jwtSecret.length < 32) {
    if (isProduction) {
      throw new Error(
        `[FATAL ENV] JWT_SECRET deve conter no mínimo 32 caracteres para garantir a segurança da criptografia em produção.`
      );
    } else {
      console.warn(
        `[ENV WARNING] JWT_SECRET possui menos de 32 caracteres. Recomenda-se gerar uma chave com no mínimo 32 caracteres.`
      );
    }
  }

  if (isProduction && missing.length > 0) {
    throw new Error(
      `[FATAL ENV ERROR] As seguintes variáveis de ambiente obrigatórias estão ausentes em produção:\n  - ${missing.join(
        "\n  - "
      )}\nPor favor configure-as antes de iniciar a aplicação.`
    );
  }
}

// Executa validação de inicialização
validateEnv();

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  DATABASE_URL: process.env.DATABASE_URL || "",
  DIRECT_URL: process.env.DIRECT_URL || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
  CRON_SECRET: process.env.CRON_SECRET || "",
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || "",
  RESEND_API_KEY: process.env.RESEND_API_KEY || "",
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL || "",
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || "",
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
};

